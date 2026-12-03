const DEFAULT_BACKEND_URL = 'https://rakshanet-shield-kappa.vercel.app';
const CACHE_TTL_MS = 15 * 60 * 1000;
const scanCache = new Map();

const SUSPICIOUS_TLDS = ['.xyz', '.top', '.work', '.club', '.buzz', '.cfd', '.click', '.site', '.live', '.rest'];
const BRAND_KEYWORDS = ['sbi', 'hdfc', 'icici', 'axis', 'paytm', 'phonepe', 'gpay', 'upi', 'kyc', 'aadhaar', 'pan', 'parivahan', 'challan', 'epfo', 'uidai', 'incometax'];
const OFFICIAL_DOMAINS = ['onlinesbi.sbi', 'sbi.co.in', 'hdfcbank.com', 'icicibank.com', 'axisbank.com', 'paytm.com', 'phonepe.com', 'uidai.gov.in', 'incometax.gov.in', 'parivahan.gov.in', 'cybercrime.gov.in', 'whatsapp.com', 'web.whatsapp.com', 'google.com'];

function runFastHeuristics(urlStr, contextText = '') {
  let score = 10;
  const flags = [];
  try {
    const parsed = new URL(urlStr.startsWith('http') ? urlStr : `https://${urlStr}`);
    const host = parsed.hostname.toLowerCase();

    if (OFFICIAL_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`))) {
      return { score: 5, flags: [], isOfficial: true };
    }

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      score += 45;
      flags.push('Raw IP address URL');
    }

    if (SUSPICIOUS_TLDS.some((tld) => host.endsWith(tld))) {
      score += 35;
      flags.push(`High-risk TLD (${host.slice(host.lastIndexOf('.'))})`);
    }

    const matchedBrand = BRAND_KEYWORDS.find((b) => host.includes(b));
    if (matchedBrand) {
      score += 40;
      flags.push(`Impersonates "${matchedBrand.toUpperCase()}" on unofficial domain`);
    }

    if (/\.apk(\?|$)/i.test(parsed.pathname)) {
      score += 45;
      flags.push('Direct APK download link');
    }

    const lowerCtx = contextText.toLowerCase();
    if (/(kyc|otp|account block|urgent|electricity|challan|lottery|prize|won ₹|claim)/i.test(lowerCtx)) {
      score += 20;
      flags.push('Urgency/scam keywords in message');
    }
  } catch {
    score = 25;
  }
  return { score: Math.min(99, score), flags, isOfficial: false };
}

async function getBackendUrl() {
  const data = await chrome.storage.sync.get(['backendUrl']);
  return (data.backendUrl || DEFAULT_BACKEND_URL).replace(/\/+$/, '');
}

async function isLiveGuardEnabled() {
  const data = await chrome.storage.sync.get(['liveGuardEnabled']);
  return data.liveGuardEnabled !== false; // default ON
}

async function recordLiveAlert(alertItem) {
  const data = await chrome.storage.local.get(['liveAlerts']);
  const alerts = Array.isArray(data.liveAlerts) ? data.liveAlerts : [];
  const next = [alertItem, ...alerts.filter((a) => a.url !== alertItem.url)].slice(0, 20);
  await chrome.storage.local.set({ liveAlerts: next });
}

async function scanWithBackend(url, pageSnippet = '') {
  const cached = scanCache.get(url);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.result;
  }

  const heuristic = runFastHeuristics(url, pageSnippet);
  if (heuristic.isOfficial) {
    const safeRes = {
      backendUrl: await getBackendUrl(),
      vtResult: { malicious: 0, suspicious: 0, totalEngines: 90, mode: 'official' },
      aiVerdict: { verdict: 'SAFE', riskScore: 5, reason: 'Verified official domain.' }
    };
    scanCache.set(url, { ts: Date.now(), result: safeRes });
    return safeRes;
  }

  const backendUrl = await getBackendUrl();

  const [vtResult, aiResult] = await Promise.all([
    fetch(`${backendUrl}/api/virustotal/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'url', target: url })
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),

    fetch(`${backendUrl}/api/openrouter/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stream: false,
        temperature: 0.2,
        max_tokens: 280,
        messages: [
          {
            role: 'system',
            content:
              'You are RakshaNet Shield browser guard. Return ONLY JSON: {"verdict":"SAFE"|"SUSPICIOUS"|"DANGEROUS","riskScore":0-100,"reason":"1 concise sentence"}'
          },
          {
            role: 'user',
            content: `URL: ${url}\nMessage/Page context: ${(pageSnippet || '').slice(0, 800)}`
          }
        ]
      })
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
  ]);

  let aiVerdict = {
    verdict: heuristic.score >= 70 ? 'DANGEROUS' : heuristic.score >= 40 ? 'SUSPICIOUS' : 'SAFE',
    riskScore: heuristic.score,
    reason: heuristic.flags.length ? heuristic.flags.join('; ') : 'No immediate phishing patterns detected.'
  };

  const rawContent = aiResult?.choices?.[0]?.message?.content;
  if (rawContent) {
    try {
      const cleaned = rawContent.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleaned);
      aiVerdict = {
        verdict: parsed.verdict || aiVerdict.verdict,
        riskScore: Math.max(heuristic.score, Number(parsed.riskScore || 0)),
        reason: parsed.reason || aiVerdict.reason
      };
    } catch {
      aiVerdict.reason = rawContent.slice(0, 140);
    }
  }

  // Escalate if VirusTotal flagged the link
  if (vtResult && (vtResult.malicious > 0 || vtResult.suspicious > 0)) {
    const vtScore = Math.min(99, 55 + vtResult.malicious * 10 + vtResult.suspicious * 5);
    aiVerdict.riskScore = Math.max(aiVerdict.riskScore, vtScore);
    aiVerdict.verdict = vtResult.malicious >= 2 || aiVerdict.riskScore >= 70 ? 'DANGEROUS' : 'SUSPICIOUS';
  }

  const finalResult = { backendUrl, vtResult, aiVerdict };
  scanCache.set(url, { ts: Date.now(), result: finalResult });
  return finalResult;
}

function notifyThreat(url, aiVerdict, source, tabId) {
  if (tabId) {
    chrome.action.setBadgeText({ text: '!', tabId });
    chrome.action.setBadgeBackgroundColor({ color: '#FF2E93', tabId });
  }

  chrome.notifications.create(`rn-${Date.now()}`, {
    type: 'basic',
    iconUrl: 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#FF2E93"/><path d="M32 10L50 18v14c0 12-8 21-18 24-10-3-18-12-18-24V18l18-8z" fill="#fff"/></svg>'),
    title: `🛡️ RakshaNet ${aiVerdict.verdict} Link (${source})`,
    message: `${url.slice(0, 60)} — Risk ${aiVerdict.riskScore}/100: ${aiVerdict.reason}`,
    priority: 2
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SCAN_TAB') {
    scanWithBackend(message.url, message.snippet)
      .then((res) => sendResponse({ ok: true, data: res }))
      .catch((err) => sendResponse({ ok: false, error: err.message }));
    return true;
  }

  if (message.type === 'SCAN_LINK_LIVE') {
    isLiveGuardEnabled().then((enabled) => {
      if (!enabled) {
        return sendResponse({ ok: true, skipped: true });
      }
      scanWithBackend(message.url, message.snippet || '')
        .then(async (res) => {
          const { aiVerdict, vtResult } = res;
          if (aiVerdict.verdict === 'DANGEROUS' || aiVerdict.verdict === 'SUSPICIOUS') {
            notifyThreat(message.url, aiVerdict, message.source || 'Live Guard', sender?.tab?.id);
            await recordLiveAlert({
              url: message.url,
              verdict: aiVerdict.verdict,
              riskScore: aiVerdict.riskScore,
              reason: aiVerdict.reason,
              vtMalicious: vtResult?.malicious || 0,
              source: message.source || 'Web',
              time: new Date().toLocaleTimeString()
            });
          }
          sendResponse({ ok: true, data: res });
        })
        .catch((err) => sendResponse({ ok: false, error: err.message }));
    });
    return true;
  }

  if (message.type === 'SET_LIVE_GUARD') {
    chrome.storage.sync.set({ liveGuardEnabled: Boolean(message.enabled) }).then(() => {
      sendResponse({ ok: true });
    });
    return true;
  }

  if (message.type === 'GET_LIVE_STATUS') {
    Promise.all([isLiveGuardEnabled(), chrome.storage.local.get(['liveAlerts'])]).then(([enabled, local]) => {
      sendResponse({ ok: true, enabled, alerts: local.liveAlerts || [] });
    });
    return true;
  }

  if (message.type === 'CLEAR_ALERTS') {
    chrome.storage.local.set({ liveAlerts: [] }).then(() => sendResponse({ ok: true }));
    return true;
  }

  if (message.type === 'SET_BACKEND_URL') {
    chrome.storage.sync.set({ backendUrl: message.url }).then(() => {
      sendResponse({ ok: true });
    });
    return true;
  }

  if (message.type === 'GET_BACKEND_URL') {
    getBackendUrl().then((url) => sendResponse({ ok: true, url }));
    return true;
  }
});

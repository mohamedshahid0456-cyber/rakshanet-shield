(function () {
  if (window.__rakshaNetWhatsAppGuard) return;
  window.__rakshaNetWhatsAppGuard = true;

  const URL_REGEX = /(https?:\/\/[^\s<>"']+|(?:www\.)[a-zA-Z0-9-]+\.[a-zA-Z]{2,}[^\s<>"']*)/gi;
  const scannedResults = new Map();
  const inFlight = new Set();

  function showWhatsAppToast(url, aiVerdict, vtResult) {
    let container = document.getElementById('rakshanet-wa-toast-wrap');
    if (!container) {
      container = document.createElement('div');
      container.id = 'rakshanet-wa-toast-wrap';
      container.style.cssText =
        'position:fixed;bottom:20px;right:20px;z-index:2147483647;display:flex;flex-direction:column;gap:10px;max-width:360px;font-family:system-ui,-apple-system,sans-serif;';
      document.body.appendChild(container);
    }

    const isDanger = aiVerdict.verdict === 'DANGEROUS';
    const toast = document.createElement('div');
    toast.style.cssText = `background:#0b0f1c;color:#f8fafc;border:2px solid ${
      isDanger ? '#ff2e93' : '#f59e0b'
    };border-radius:14px;padding:12px 14px;box-shadow:0 12px 32px rgba(0,0,0,0.55);animation:fadeIn 0.2s ease;`;

    const vtText =
      vtResult && vtResult.totalEngines > 0
        ? `VirusTotal: ${vtResult.malicious}/${vtResult.totalEngines} flagged`
        : 'AI Heuristic + Threat Guard';

    toast.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
        <span style="font-size:12px;font-weight:800;color:${isDanger ? '#ff2e93' : '#fbbf24'};">
          🛡️ WHATSAPP LINK ALERT • ${aiVerdict.verdict} (${aiVerdict.riskScore}/100)
        </span>
        <button class="rn-close" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:14px;font-weight:bold;">✕</button>
      </div>
      <div style="font-size:11px;color:#38bdf8;word-break:break-all;margin-bottom:4px;">${url}</div>
      <div style="font-size:11.5px;color:#e2e8f0;line-height:1.4;margin-bottom:6px;">${aiVerdict.reason}</div>
      <div style="font-size:10px;color:#94a3b8;">${vtText} • Do NOT share OTP/UPI PIN</div>
    `;

    toast.querySelector('.rn-close')?.addEventListener('click', () => toast.remove());
    container.prepend(toast);
    setTimeout(() => toast.remove(), 14000);
  }

  function decorateMessageLink(anchor, url, res) {
    if (!anchor || anchor.dataset.rnDecorated === 'done') return;
    anchor.dataset.rnDecorated = 'done';

    const { aiVerdict } = res;
    const badge = document.createElement('span');
    badge.style.cssText =
      'display:inline-flex;align-items:center;gap:4px;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:700;vertical-align:middle;font-family:system-ui,sans-serif;';

    if (aiVerdict.verdict === 'DANGEROUS' || aiVerdict.verdict === 'SUSPICIOUS') {
      const isDanger = aiVerdict.verdict === 'DANGEROUS';
      badge.style.background = isDanger ? '#ff2e93' : '#f59e0b';
      badge.style.color = '#ffffff';
      badge.textContent = `⚠️ ${aiVerdict.verdict} (${aiVerdict.riskScore}%)`;
      anchor.style.outline = `2px solid ${isDanger ? '#ff2e93' : '#f59e0b'}`;
      anchor.style.borderRadius = '4px';
      anchor.style.padding = '0 3px';

      anchor.addEventListener(
        'click',
        (e) => {
          const proceed = window.confirm(
            `🛡️ RakshaNet Shield Warning!\n\nThis WhatsApp link was flagged as ${aiVerdict.verdict} (Risk: ${aiVerdict.riskScore}/100).\nReason: ${aiVerdict.reason}\n\nLink: ${url}\n\nDo you still want to open it?`
          );
          if (!proceed) {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        true
      );
    } else {
      badge.style.background = 'rgba(16, 185, 129, 0.18)';
      badge.style.color = '#10b981';
      badge.style.border = '1px solid rgba(16, 185, 129, 0.4)';
      badge.textContent = '✓ Safe';
    }

    anchor.insertAdjacentElement('afterend', badge);
  }

  function scanUrlFromMessage(url, messageText, anchorEl) {
    const normalized = url.startsWith('http') ? url : `https://${url}`;
    if (normalized.includes('whatsapp.com') || normalized.includes('wa.me')) return;

    if (scannedResults.has(normalized)) {
      if (anchorEl) decorateMessageLink(anchorEl, normalized, scannedResults.get(normalized));
      return;
    }

    if (inFlight.has(normalized)) return;
    inFlight.add(normalized);

    chrome.runtime.sendMessage(
      {
        type: 'SCAN_LINK_LIVE',
        url: normalized,
        snippet: messageText.slice(0, 500),
        source: 'WhatsApp Message'
      },
      (res) => {
        inFlight.delete(normalized);
        if (chrome.runtime.lastError || !res?.ok || res?.skipped || !res?.data) return;

        scannedResults.set(normalized, res.data);
        if (anchorEl) decorateMessageLink(anchorEl, normalized, res.data);

        const { aiVerdict, vtResult } = res.data;
        if (aiVerdict.verdict === 'DANGEROUS' || aiVerdict.verdict === 'SUSPICIOUS') {
          showWhatsAppToast(normalized, aiVerdict, vtResult);
        }
      }
    );
  }

  function scanWhatsAppMessages() {
    // Only scan inside actual WhatsApp message containers (#main message rows / bubbles)
    const messageNodes = document.querySelectorAll(
      '#main [data-pre-plain-text], #main .message-in, #main .message-out'
    );

    messageNodes.forEach((msgNode) => {
      if (msgNode.dataset.rnScanned === '1') return;
      msgNode.dataset.rnScanned = '1';

      const msgText = msgNode.innerText || '';
      const anchors = msgNode.querySelectorAll('a[href]');

      anchors.forEach((a) => {
        const href = a.getAttribute('href') || '';
        if (href.startsWith('http')) {
          scanUrlFromMessage(href, msgText, a);
        }
      });

      // Also catch plain-text URLs inside message bubbles that aren't wrapped in <a>
      const textMatches = msgText.match(URL_REGEX) || [];
      textMatches.forEach((rawUrl) => {
        const alreadyAnchor = Array.from(anchors).some((a) => (a.getAttribute('href') || '').includes(rawUrl));
        if (!alreadyAnchor) {
          scanUrlFromMessage(rawUrl, msgText, null);
        }
      });
    });
  }

  // Initial scan + continuous MutationObserver for live incoming WhatsApp messages
  scanWhatsAppMessages();
  const observer = new MutationObserver(() => {
    scanWhatsAppMessages();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
})();

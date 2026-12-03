(function () {
  if (window.__rakshaNetInjected) return;
  window.__rakshaNetInjected = true;

  // Skip WhatsApp Web here because whatsapp_guard.js handles live message scanning there
  if (window.location.hostname === 'web.whatsapp.com') return;

  function showBanner(verdict, riskScore, reason) {
    if (document.getElementById('rakshanet-warning-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'rakshanet-warning-banner';
    const isDanger = verdict === 'DANGEROUS';
    banner.style.cssText = `position:fixed;top:0;left:0;right:0;z-index:2147483647;background:${
      isDanger
        ? 'linear-gradient(90deg,#dc2626,#ff2e93)'
        : 'linear-gradient(90deg,#d97706,#f59e0b)'
    };color:#fff;padding:10px 16px;font-family:system-ui,sans-serif;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 4px 20px rgba(0,0,0,0.4);`;
    banner.innerHTML = `
      <span>🛡️ RakshaNet Shield (${verdict} • Risk ${riskScore}/100): ${reason}</span>
      <button id="rakshanet-dismiss" style="background:rgba(0,0,0,0.3);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:6px;padding:4px 10px;cursor:pointer;font-size:12px;flex-shrink:0;">Dismiss</button>
    `;
    document.body?.prepend(banner);
    document.getElementById('rakshanet-dismiss')?.addEventListener('click', () => banner.remove());
  }

  const currentUrl = window.location.href;
  if (currentUrl.startsWith('http')) {
    const snippet = (document.body?.innerText || '').slice(0, 600);
    chrome.runtime.sendMessage(
      { type: 'SCAN_LINK_LIVE', url: currentUrl, snippet, source: 'Browser Tab' },
      (res) => {
        if (chrome.runtime.lastError || !res?.ok || res?.skipped) return;
        const aiVerdict = res.data?.aiVerdict;
        if (aiVerdict && (aiVerdict.verdict === 'DANGEROUS' || aiVerdict.verdict === 'SUSPICIOUS')) {
          showBanner(aiVerdict.verdict, aiVerdict.riskScore, aiVerdict.reason);
        }
      }
    );
  }
})();

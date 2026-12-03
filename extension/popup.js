const tabUrlEl = document.getElementById('tab-url');
const scanBtn = document.getElementById('scan-btn');
const resultBox = document.getElementById('result-box');
const backendInput = document.getElementById('backend-input');
const saveBackendBtn = document.getElementById('save-backend');
const liveToggleBtn = document.getElementById('live-toggle');
const alertsListEl = document.getElementById('alerts-list');
const clearAlertsBtn = document.getElementById('clear-alerts');

let activeUrl = '';
let liveEnabled = true;

function renderAlerts(alerts) {
  if (!alerts || alerts.length === 0) {
    alertsListEl.innerHTML = '<div style="color:#64748b;">No threats detected yet.</div>';
    return;
  }
  alertsListEl.innerHTML = alerts
    .map(
      (a) => `
      <div class="alert-item">
        <div style="display:flex;justify-content:space-between;font-weight:700;color:${
          a.verdict === 'DANGEROUS' ? '#f87171' : '#fbbf24'
        };">
          <span>${a.verdict} (${a.riskScore}/100) • ${a.source}</span>
          <span style="color:#64748b;font-weight:400;">${a.time || ''}</span>
        </div>
        <div style="color:#38bdf8;word-break:break-all;margin:2px 0;">${a.url}</div>
        <div style="color:#94a3b8;">${a.reason}</div>
      </div>`
    )
    .join('');
}

function updateToggleUI(enabled) {
  liveEnabled = enabled;
  liveToggleBtn.textContent = enabled ? 'ON' : 'OFF';
  liveToggleBtn.classList.toggle('off', !enabled);
}

chrome.runtime.sendMessage({ type: 'GET_LIVE_STATUS' }, (res) => {
  if (res?.ok) {
    updateToggleUI(res.enabled);
    renderAlerts(res.alerts);
  }
});

chrome.runtime.sendMessage({ type: 'GET_BACKEND_URL' }, (res) => {
  if (res?.ok && res.url) backendInput.value = res.url;
});

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  activeUrl = tabs?.[0]?.url || 'Unknown';
  tabUrlEl.textContent = activeUrl;
});

liveToggleBtn.addEventListener('click', () => {
  const next = !liveEnabled;
  chrome.runtime.sendMessage({ type: 'SET_LIVE_GUARD', enabled: next }, () => {
    updateToggleUI(next);
  });
});

clearAlertsBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'CLEAR_ALERTS' }, () => {
    renderAlerts([]);
  });
});

saveBackendBtn.addEventListener('click', () => {
  const url = backendInput.value.trim();
  if (!url) return;
  chrome.runtime.sendMessage({ type: 'SET_BACKEND_URL', url }, () => {
    saveBackendBtn.textContent = 'Saved ✓';
    setTimeout(() => (saveBackendBtn.textContent = 'Save'), 1200);
  });
});

scanBtn.addEventListener('click', () => {
  if (!activeUrl || !activeUrl.startsWith('http')) {
    resultBox.style.display = 'block';
    resultBox.innerHTML = '<span style="color:#f59e0b;">Open an http/https webpage to scan.</span>';
    return;
  }

  scanBtn.disabled = true;
  scanBtn.textContent = 'Scanning with AI + VT...';
  resultBox.style.display = 'none';

  chrome.runtime.sendMessage({ type: 'SCAN_TAB', url: activeUrl, snippet: '' }, (res) => {
    scanBtn.disabled = false;
    scanBtn.textContent = 'Scan Active Tab (AI + VirusTotal)';
    resultBox.style.display = 'block';

    if (!res?.ok) {
      resultBox.innerHTML = `<span style="color:#f87171;">Error: ${res?.error || 'Backend unreachable'}</span>`;
      return;
    }

    const { vtResult, aiVerdict } = res.data;
    const vtText = vtResult
      ? `${vtResult.malicious || 0}/${vtResult.totalEngines || 0} engines flagged`
      : 'VT unavailable';
    const color =
      aiVerdict.verdict === 'DANGEROUS'
        ? '#f87171'
        : aiVerdict.verdict === 'SUSPICIOUS'
        ? '#fbbf24'
        : '#34d399';

    resultBox.innerHTML = `
      <div style="font-weight:800;color:${color};margin-bottom:6px;">
        VERDICT: ${aiVerdict.verdict} (Risk: ${aiVerdict.riskScore}/100)
      </div>
      <div style="color:#cbd5e1;margin-bottom:6px;">${aiVerdict.reason}</div>
      <div style="font-size:11px;color:#94a3b8;">VirusTotal: ${vtText}</div>
    `;
  });
});

import { VirusTotalReport } from '../types';

const VT_KEY_STORAGE = 'rakshanet_vt_api_key';

export function getStoredVTApiKey(): string {
  try {
    return localStorage.getItem(VT_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setStoredVTApiKey(key: string): void {
  try {
    const clean = key.trim();
    if (clean) {
      localStorage.setItem(VT_KEY_STORAGE, clean);
    } else {
      localStorage.removeItem(VT_KEY_STORAGE);
    }
  } catch {
    // Ignore storage error
  }
}

export async function computeFileSHA256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function checkServerVTStatus(): Promise<{ serverKeyConfigured: boolean }> {
  try {
    const res = await fetch('/api/virustotal/status');
    if (!res.ok) return { serverKeyConfigured: false };
    return await res.json();
  } catch {
    return { serverKeyConfigured: false };
  }
}

export function detectVTTargetType(input: string): 'url' | 'domain' | 'ip' | 'file_hash' | null {
  const val = input.trim();
  if (/^[a-fA-F0-9]{64}$/.test(val)) return 'file_hash';
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(val)) return 'ip';
  if (/^https?:\/\//i.test(val) || val.includes('/')) return 'url';
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val) && !val.includes('@')) return 'domain';
  return null;
}

function buildSimulatedVTReport(
  type: 'url' | 'domain' | 'ip' | 'file_hash',
  target: string,
  reason?: string
): VirusTotalReport {
  const lower = target.toLowerCase();
  const isKnownTrusted =
    lower.includes('onlinesbi.sbi') ||
    lower.includes('hdfcbank.com') ||
    lower.includes('icicibank.com') ||
    lower.includes('gov.in') ||
    lower === '8.8.8.8' ||
    lower === 'google.com';

  const isHighRisk =
    lower.includes('.xyz') ||
    lower.includes('.site') ||
    lower.includes('.top') ||
    lower.includes('.apk') ||
    lower.includes('kyc') ||
    lower.includes('echallan') ||
    lower.includes('103.145.22.84');

  if (isKnownTrusted) {
    return {
      mode: 'simulated',
      target,
      type,
      malicious: 0,
      suspicious: 0,
      harmless: 74,
      undetected: 18,
      totalEngines: 92,
      reputation: 100,
      flaggedVendors: [],
      error: reason
    };
  }

  if (isHighRisk) {
    return {
      mode: 'simulated',
      target,
      type,
      malicious: 16,
      suspicious: 4,
      harmless: 48,
      undetected: 24,
      totalEngines: 92,
      reputation: -68,
      flaggedVendors: [
        { engine: 'Google Safebrowsing', result: 'phishing', category: 'malicious' },
        { engine: 'Kaspersky', result: 'Phishing', category: 'malicious' },
        { engine: 'BitDefender', result: 'phishing', category: 'malicious' },
        { engine: 'Fortinet', result: 'Phishing', category: 'malicious' },
        { engine: 'ESET', result: 'phishing', category: 'malicious' },
        { engine: 'CRDF', result: 'malicious', category: 'malicious' }
      ],
      error: reason
    };
  }

  return {
    mode: 'simulated',
    target,
    type,
    malicious: 1,
    suspicious: 2,
    harmless: 61,
    undetected: 28,
    totalEngines: 92,
    reputation: -5,
    flaggedVendors: [
      { engine: 'AlphaSOC', result: 'suspicious', category: 'suspicious' },
      { engine: 'Criminal IP', result: 'suspicious', category: 'suspicious' }
    ],
    error: reason
  };
}

export async function scanWithVirusTotal(
  type: 'url' | 'domain' | 'ip' | 'file_hash',
  target: string
): Promise<VirusTotalReport> {
  const apiKey = getStoredVTApiKey();

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (apiKey) {
      headers['x-vt-api-key'] = apiKey;
    }

    const res = await fetch('/api/virustotal/scan', {
      method: 'POST',
      headers,
      body: JSON.stringify({ type, target })
    });

    const data = await res.json();

    if (!res.ok) {
      // Fallback to clearly labeled simulated mode when no key or API error occurs
      const reason =
        data?.error === 'NO_API_KEY'
          ? 'No API key configured — using local heuristic simulation'
          : data?.message || `VirusTotal API error (${res.status})`;
      return buildSimulatedVTReport(type, target, reason);
    }

    return data as VirusTotalReport;
  } catch {
    return buildSimulatedVTReport(type, target, 'Proxy unreachable — using local heuristic simulation');
  }
}

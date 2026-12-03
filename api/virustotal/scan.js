function formatVTResponse(data, type, target, permalink) {
  const attrs = data?.data?.attributes || {};
  const stats = attrs.last_analysis_stats || {};
  const results = attrs.last_analysis_results || {};

  const malicious = Number(stats.malicious || 0);
  const suspicious = Number(stats.suspicious || 0);
  const harmless = Number(stats.harmless || 0);
  const undetected = Number(stats.undetected || 0);
  const totalEngines = malicious + suspicious + harmless + undetected;

  const flaggedVendors = Object.entries(results)
    .filter(([, val]) => val && (val.category === 'malicious' || val.category === 'suspicious'))
    .slice(0, 12)
    .map(([engine, val]) => ({
      engine,
      result: val.result || val.category,
      category: val.category
    }));

  return {
    mode: 'live',
    target,
    type,
    malicious,
    suspicious,
    harmless,
    undetected,
    totalEngines,
    reputation: typeof attrs.reputation === 'number' ? attrs.reputation : undefined,
    flaggedVendors,
    permalink
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-vt-api-key');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const headerKey = typeof req.headers['x-vt-api-key'] === 'string' ? req.headers['x-vt-api-key'].trim() : '';
  const apiKey = headerKey || (process.env.VIRUSTOTAL_API_KEY || '').trim();

  if (!apiKey) {
    return res.status(401).json({
      error: 'NO_API_KEY',
      message: 'VirusTotal API key not configured. Add VIRUSTOTAL_API_KEY in Vercel Environment Variables or Settings.'
    });
  }

  const { type, target } = req.body || {};
  if (!type || !target || typeof target !== 'string') {
    return res.status(400).json({ error: 'BAD_REQUEST', message: 'Missing type or target.' });
  }

  const cleanTarget = target.trim();
  const vtHeaders = {
    'x-apikey': apiKey,
    Accept: 'application/json'
  };

  try {
    let endpoint = '';
    let permalink = '';

    if (type === 'url') {
      const normalizedUrl = /^https?:\/\//i.test(cleanTarget) ? cleanTarget : `http://${cleanTarget}`;
      const urlId = Buffer.from(normalizedUrl).toString('base64url');
      endpoint = `https://www.virustotal.com/api/v3/urls/${urlId}`;
      permalink = `https://www.virustotal.com/gui/url/${urlId}`;

      let vtRes = await fetch(endpoint, { headers: vtHeaders });

      if (vtRes.status === 404) {
        const submitRes = await fetch('https://www.virustotal.com/api/v3/urls', {
          method: 'POST',
          headers: {
            'x-apikey': apiKey,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({ url: normalizedUrl }).toString()
        });

        if (!submitRes.ok) {
          const errJson = await submitRes.json().catch(() => ({}));
          return res.status(submitRes.status).json({
            error: errJson?.error?.code || 'VT_ERROR',
            message: errJson?.error?.message || `VirusTotal URL submit error (${submitRes.status})`
          });
        }

        await new Promise((r) => setTimeout(r, 1500));
        vtRes = await fetch(endpoint, { headers: vtHeaders });
        if (vtRes.status === 404) {
          return res.status(200).json({
            mode: 'live',
            target: cleanTarget,
            type,
            malicious: 0,
            suspicious: 0,
            harmless: 0,
            undetected: 0,
            totalEngines: 0,
            flaggedVendors: [],
            permalink,
            pending: true
          });
        }
      }

      if (!vtRes.ok) {
        const errJson = await vtRes.json().catch(() => ({}));
        return res.status(vtRes.status).json({
          error: errJson?.error?.code || 'VT_ERROR',
          message: errJson?.error?.message || `VirusTotal API error (${vtRes.status})`
        });
      }

      const data = await vtRes.json();
      return res.status(200).json(formatVTResponse(data, type, cleanTarget, permalink));
    }

    if (type === 'domain') {
      const cleanDomain = cleanTarget.replace(/^https?:\/\//i, '').split('/')[0].split(':')[0].toLowerCase();
      endpoint = `https://www.virustotal.com/api/v3/domains/${encodeURIComponent(cleanDomain)}`;
      permalink = `https://www.virustotal.com/gui/domain/${encodeURIComponent(cleanDomain)}`;
    } else if (type === 'ip') {
      endpoint = `https://www.virustotal.com/api/v3/ip_addresses/${encodeURIComponent(cleanTarget)}`;
      permalink = `https://www.virustotal.com/gui/ip-address/${encodeURIComponent(cleanTarget)}`;
    } else if (type === 'file_hash') {
      endpoint = `https://www.virustotal.com/api/v3/files/${encodeURIComponent(cleanTarget)}`;
      permalink = `https://www.virustotal.com/gui/file/${encodeURIComponent(cleanTarget)}`;
    } else {
      return res.status(400).json({ error: 'BAD_TYPE', message: `Unsupported type: ${type}` });
    }

    const vtRes = await fetch(endpoint, { headers: vtHeaders });
    if (vtRes.status === 404) {
      return res.status(200).json({
        mode: 'live',
        target: cleanTarget,
        type,
        malicious: 0,
        suspicious: 0,
        harmless: 0,
        undetected: 0,
        totalEngines: 0,
        flaggedVendors: [],
        permalink,
        notFoundInVT: true
      });
    }

    if (!vtRes.ok) {
      const errJson = await vtRes.json().catch(() => ({}));
      return res.status(vtRes.status).json({
        error: errJson?.error?.code || 'VT_ERROR',
        message: errJson?.error?.message || `VirusTotal API error (${vtRes.status})`
      });
    }

    const data = await vtRes.json();
    return res.status(200).json(formatVTResponse(data, type, cleanTarget, permalink));
  } catch (err) {
    return res.status(502).json({
      error: 'NETWORK_ERROR',
      message: `Failed to reach VirusTotal API: ${err.message}`
    });
  }
}

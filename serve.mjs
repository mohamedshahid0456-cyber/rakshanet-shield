import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 5173;

// Load environment variable from process.env or .env if present
function loadEnvKey(keyName = 'VIRUSTOTAL_API_KEY') {
  if (process.env[keyName]) return process.env[keyName].trim();
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx > 0) {
        const k = trimmed.slice(0, eqIdx).trim();
        const v = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
        if (k === keyName && v) return v;
      }
    }
  }
  return '';
}

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'text/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=UTF-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, x-vt-api-key',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1024 * 256) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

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

async function handleVirusTotalScan(req, res) {
  const headerKey = typeof req.headers['x-vt-api-key'] === 'string' ? req.headers['x-vt-api-key'].trim() : '';
  const apiKey = headerKey || loadEnvKey();

  if (!apiKey) {
    return sendJson(res, 401, {
      error: 'NO_API_KEY',
      message: 'VirusTotal API key not configured. Add one in Settings or .env (VIRUSTOTAL_API_KEY).'
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: err.message });
  }

  const { type, target } = body;
  if (!type || !target || typeof target !== 'string') {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: 'Missing type or target.' });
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

      // If URL has never been analyzed on VT, submit it for scanning first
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
          return sendJson(res, submitRes.status, {
            error: errJson?.error?.code || 'VT_ERROR',
            message: errJson?.error?.message || `VirusTotal URL submit error (${submitRes.status})`
          });
        }

        // Brief wait and re-check URL report
        await new Promise((r) => setTimeout(r, 1500));
        vtRes = await fetch(endpoint, { headers: vtHeaders });
        if (vtRes.status === 404) {
          return sendJson(res, 200, {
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
        return sendJson(res, vtRes.status, {
          error: errJson?.error?.code || 'VT_ERROR',
          message: errJson?.error?.message || `VirusTotal API error (${vtRes.status})`
        });
      }

      const data = await vtRes.json();
      return sendJson(res, 200, formatVTResponse(data, type, cleanTarget, permalink));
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
      return sendJson(res, 400, { error: 'BAD_TYPE', message: `Unsupported type: ${type}` });
    }

    const vtRes = await fetch(endpoint, { headers: vtHeaders });
    if (vtRes.status === 404) {
      return sendJson(res, 200, {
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
      return sendJson(res, vtRes.status, {
        error: errJson?.error?.code || 'VT_ERROR',
        message: errJson?.error?.message || `VirusTotal API error (${vtRes.status})`
      });
    }

    const data = await vtRes.json();
    return sendJson(res, 200, formatVTResponse(data, type, cleanTarget, permalink));
  } catch (err) {
    return sendJson(res, 502, {
      error: 'NETWORK_ERROR',
      message: `Failed to reach VirusTotal API: ${err.message}`
    });
  }
}

async function handleOpenRouterChat(req, res) {
  const apiKey = loadEnvKey('OPENROUTER_API_KEY');
  if (!apiKey) {
    return sendJson(res, 401, {
      error: 'NO_API_KEY',
      message: 'OpenRouter API key not configured. Add OPENROUTER_API_KEY to .env.'
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: err.message });
  }

  const { messages, model, stream = false, temperature = 0.3, max_tokens = 900, response_format } = body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: 'Missing messages array.' });
  }

  const selectedModel = model || loadEnvKey('OPENROUTER_MODEL') || 'meta-llama/llama-3.3-70b-instruct';

  const payload = {
    model: selectedModel,
    messages,
    stream: Boolean(stream),
    temperature,
    max_tokens
  };
  if (response_format) {
    payload.response_format = response_format;
  }

  try {
    const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://127.0.0.1:5173',
        'X-Title': 'RakshaNet Shield'
      },
      body: JSON.stringify(payload)
    });

    if (!orRes.ok) {
      const errText = await orRes.text().catch(() => '');
      let errJson = {};
      try { errJson = JSON.parse(errText); } catch {}
      return sendJson(res, orRes.status, {
        error: errJson?.error?.code || 'OPENROUTER_ERROR',
        message: errJson?.error?.message || errText || `OpenRouter API error (${orRes.status})`
      });
    }

    if (stream && orRes.body) {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=UTF-8',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*'
      });
      const reader = orRes.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(decoder.decode(value, { stream: true }));
      }
      return res.end();
    }

    const data = await orRes.json();
    return sendJson(res, 200, data);
  } catch (err) {
    return sendJson(res, 502, {
      error: 'NETWORK_ERROR',
      message: `Failed to reach OpenRouter API: ${err.message}`
    });
  }
}

const server = http.createServer(async (req, res) => {
  const reqUrl = (req.url || '/').split('?')[0];

  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, x-vt-api-key',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    });
    return res.end();
  }

  // VirusTotal API Proxy Routes
  if (reqUrl === '/api/virustotal/status' && req.method === 'GET') {
    const serverKeySet = Boolean(loadEnvKey('VIRUSTOTAL_API_KEY'));
    return sendJson(res, 200, { serverKeyConfigured: serverKeySet });
  }

  if (reqUrl === '/api/virustotal/scan' && req.method === 'POST') {
    return handleVirusTotalScan(req, res);
  }

  // OpenRouter AI Proxy Routes
  if (reqUrl === '/api/openrouter/status' && req.method === 'GET') {
    const serverKeySet = Boolean(loadEnvKey('OPENROUTER_API_KEY'));
    return sendJson(res, 200, { serverKeyConfigured: serverKeySet });
  }

  if (reqUrl === '/api/openrouter/chat' && req.method === 'POST') {
    return handleOpenRouterChat(req, res);
  }

  // Static Frontend Serving
  let reqPath = decodeURI(reqUrl);
  if (reqPath === '/') reqPath = '/index.html';

  let filePath = path.join(DIST_DIR, reqPath);

  // Fallback to index.html for SPA client-side routing
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end('Server Error: ' + err.code);
    } else {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*'
      });
      res.end(content);
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`RakshaNet Shield server running at http://0.0.0.0:${PORT}/`);
});

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = (process.env.OPENROUTER_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(401).json({
      error: 'NO_API_KEY',
      message: 'OpenRouter API key not configured. Add OPENROUTER_API_KEY in Vercel Environment Variables.'
    });
  }

  const { messages, model, stream = false, temperature = 0.3, max_tokens = 900, response_format } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'BAD_REQUEST', message: 'Missing messages array.' });
  }

  const selectedModel = model || (process.env.OPENROUTER_MODEL || '').trim() || 'meta-llama/llama-3.3-70b-instruct';
  const payload = {
    model: selectedModel,
    messages,
    stream: Boolean(stream),
    temperature,
    max_tokens
  };
  if (response_format) payload.response_format = response_format;

  try {
    const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': req.headers.origin || 'https://rakshanet-shield.vercel.app',
        'X-Title': 'RakshaNet Shield'
      },
      body: JSON.stringify(payload)
    });

    if (!orRes.ok) {
      const errText = await orRes.text().catch(() => '');
      let errJson = {};
      try { errJson = JSON.parse(errText); } catch {}
      return res.status(orRes.status).json({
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
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({
      error: 'NETWORK_ERROR',
      message: `Failed to reach OpenRouter API: ${err.message}`
    });
  }
}

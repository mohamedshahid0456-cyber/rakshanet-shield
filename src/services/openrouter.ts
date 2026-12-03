import { ScamCategory, Severity } from '../types';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMScamAnalysis {
  scamType: ScamCategory;
  severity: Severity;
  confidence: number;
  explanation: string;
  reasoning: string[];
  recommendations: string[];
}

const VALID_CATEGORIES: ScamCategory[] = [
  'Phishing',
  'Banking Fraud',
  'KYC Fraud',
  'Electricity Bill Scam',
  'APK Malware',
  'QR Scam',
  'Job Scam',
  'Investment Fraud',
  'Lottery Scam',
  'Crypto Scam',
  'Romance Scam'
];

const VALID_SEVERITIES: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export async function checkOpenRouterStatus(): Promise<boolean> {
  try {
    const res = await fetch('/api/openrouter/status');
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data.serverKeyConfigured);
  } catch {
    return false;
  }
}

export async function analyzeScamWithLLM(
  rawText: string,
  context?: { urls?: string[]; upiIds?: string[]; phoneNumbers?: string[] }
): Promise<LLMScamAnalysis | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const systemPrompt = `You are RakshaNet Shield's AI Cyber Threat Analyst specializing in Indian cybercrime (UPI fraud, KYC scams, APK trojans, electricity bill scams, digital arrest, phishing, IPC 419/420, IT Act 66C/66D).
Analyze the suspicious message and return ONLY a valid JSON object (no markdown fences, no extra text) with these exact keys:
{
  "scamType": one of ${JSON.stringify(VALID_CATEGORIES)},
  "severity": one of ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
  "confidence": number between 0.5 and 0.99,
  "explanation": "2-3 sentence concise forensic summary explaining the scam tactic and intent",
  "reasoning": ["3 to 4 short bullet points explaining the red flags"],
  "recommendations": ["3 actionable safety steps tailored to India, including 1930 helpline / cybercrime.gov.in if applicable"]
}`;

    const userPrompt = `Suspicious input:\n"""\n${rawText.slice(0, 2500)}\n"""${
      context
        ? `\nExtracted indicators: URLs=${(context.urls || []).join(', ') || 'none'}, UPI=${(context.upiIds || []).join(', ') || 'none'}, Phones=${(context.phoneNumbers || []).join(', ') || 'none'}`
        : ''
    }`;

    const res = await fetch('/api/openrouter/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        stream: false,
        temperature: 0.2,
        max_tokens: 650,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      })
    });

    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content || typeof content !== 'string') return null;

    // Strip optional ```json ... ``` wrappers
    const cleaned = content
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);

    const scamType: ScamCategory = VALID_CATEGORIES.includes(parsed.scamType)
      ? parsed.scamType
      : 'Phishing';
    const severity: Severity = VALID_SEVERITIES.includes(parsed.severity)
      ? parsed.severity
      : 'HIGH';
    const confidence =
      typeof parsed.confidence === 'number'
        ? Math.min(0.99, Math.max(0.5, parsed.confidence))
        : 0.88;

    return {
      scamType,
      severity,
      confidence,
      explanation:
        typeof parsed.explanation === 'string' && parsed.explanation.trim()
          ? parsed.explanation.trim()
          : '',
      reasoning: Array.isArray(parsed.reasoning)
        ? parsed.reasoning.filter((r: unknown) => typeof r === 'string' && r.trim()).slice(0, 5)
        : [],
      recommendations: Array.isArray(parsed.recommendations)
        ? parsed.recommendations.filter((r: unknown) => typeof r === 'string' && r.trim()).slice(0, 4)
        : []
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function streamCyberCopChat(
  messages: ChatMessage[],
  onChunk: (delta: string) => void
): Promise<string> {
  const res = await fetch('/api/openrouter/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      stream: true,
      temperature: 0.35,
      max_tokens: 750,
      messages
    })
  });

  if (!res.ok || !res.body) {
    throw new Error(`OpenRouter proxy error (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data:')) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === '[DONE]') continue;

      try {
        const json = JSON.parse(payload);
        const delta = json?.choices?.[0]?.delta?.content;
        if (typeof delta === 'string' && delta.length > 0) {
          fullText += delta;
          onChunk(delta);
        }
      } catch {
        // Ignore partial SSE JSON chunks
      }
    }
  }

  return fullText;
}

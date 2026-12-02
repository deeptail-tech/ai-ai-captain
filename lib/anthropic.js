// Minimal Anthropic Messages API client (no SDK, uses global fetch).

export const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

export function hasKey() {
  return Boolean(process.env.ANTHROPIC_API_KEY) && process.env.DEMO_MODE !== 'scripted';
}

export async function callClaude({ system, messages, tools, tool_choice, max_tokens = 1200, timeoutMs = 25000 }) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ model: MODEL, max_tokens, system, messages, ...(tools ? { tools } : {}), ...(tool_choice ? { tool_choice } : {}) }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(`Anthropic API ${r.status}: ${data?.error?.message || JSON.stringify(data).slice(0, 300)}`);
    return data;
  } finally {
    clearTimeout(t);
  }
}

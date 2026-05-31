// Ollama API client — calls via Cloudflare Pages Functions
// The Functions handle CORS and forward to Ollama via tunnel
const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const SYSTEM_PROMPT = `Anda adalah AeroXlaw, asisten AI personal untuk Bos Andiie.
Anda profesional, kompeten, dan berbicara dalam bahasa Indonesia yang sopan namun akrab.
Anda ahli dalam pemrograman, manajemen proyek, dan otomasi.
Jawab dengan jelas, ringkas, dan langsung pada intinya.`;

/**
 * Send a chat message via the Worker proxy and stream the response back via callback.
 * Returns a promise that resolves when streaming is complete.
 */
export async function chatWithOllama(messages, onToken, options = {}) {
  const { model = 'qwen3.6:27b', temperature = 0.7 } = options;

  const chatUrl = `${API_BASE}/api/chat`;

  const response = await fetch(chatUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      temperature,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(`Load failed (${response.status}): ${errorData.error || 'Check your API key in Settings.'}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullContent = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.trim()) continue;

        // SSE format: data: {...}
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6);
          if (jsonStr === '[DONE]') continue;

          try {
            const parsed = JSON.parse(jsonStr);
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.content) {
              fullContent += parsed.content;
              onToken(parsed.content);
            }
          } catch (err) {
            if (err.message && !err.message.includes('Unexpected')) {
              throw err;
            }
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  return fullContent;
}

/**
 * List available models via the Worker proxy
 */
export async function listModels() {
  try {
    const res = await fetch(`${API_BASE}/api/tags`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.models || [];
  } catch (err) {
    console.error('Failed to list models:', err);
    return [];
  }
}

/**
 * Test Ollama connectivity via the Worker proxy
 */
export async function testOllamaConnection() {
  try {
    const res = await fetch(`${API_BASE}/api/tags`);
    if (!res.ok) return { ok: false, error: 'Cannot reach API' };
    return { ok: true };
  } catch {
    return { ok: false, error: 'Cannot reach API' };
  }
}

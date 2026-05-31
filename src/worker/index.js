/**
 * PAWS Cloudflare Worker - Ollama API Proxy
 *
 * Sits between the frontend (Cloudflare Pages) and Ollama (via Cloudflare Tunnel).
 * Handles CORS, streaming chat, and model listing.
 */

const SYSTEM_PROMPT = `Anda adalah AeroXlaw, asisten AI personal untuk Bos Andiie.
Anda profesional, kompeten, dan berbicara dalam bahasa Indonesia yang sopan namun akrab.
Anda ahli dalam pemrograman, manajemen proyek, dan otomasi.
Jawab dengan jelas, ringkas, dan langsung pada intinya.`;

// CORS headers for all responses
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

function getOllamaUrl(env) {
  return env.OLLAMA_BASE_URL || 'https://ebooks-personal-surprising-historical.trycloudflare.com';
}

export default {
  async fetch(request, env, ctx) {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS, status: 204 });
    }

    const url = new URL(request.url);
    const pathname = url.pathname;
    const ollamaUrl = getOllamaUrl(env);

    try {
      // GET /api/tags - List models
      if (pathname === '/api/tags' && request.method === 'GET') {
        return handleListModels(ollamaUrl);
      }

      // POST /api/chat - Chat with streaming
      if (pathname === '/api/chat' && request.method === 'POST') {
        return handleChat(request, ollamaUrl);
      }

      // Fallback: proxy any other Ollama endpoint
      return handleProxy(request, pathname, ollamaUrl);
    } catch (error) {
      console.error('[PAWS Worker] Error:', error);
      return jsonResponse(
        { error: error.message || 'Internal server error' },
        500
      );
    }
  },
};

async function handleListModels(ollamaUrl) {
  try {
    const response = await fetchWithTimeout(ollamaUrl + '/api/tags', {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    }, 10000);

    if (!response.ok) {
      throw new Error(`Ollama returned ${response.status}`);
    }

    const data = await response.json();
    return jsonResponse(data);
  } catch (error) {
    return jsonResponse({ error: error.message, models: [] }, 502);
  }
}

async function handleChat(request, ollamaUrl) {
  const body = await request.json();
  const { messages, model = 'qwen3.6:27b', temperature = 0.7, stream = true } = body;

  // Build messages with system prompt
  const ollamaMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.filter(m => m.role !== 'system'),
  ];

  try {
    const ollamaResponse = await fetchWithTimeout(
      ollamaUrl + '/api/chat',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: ollamaMessages,
          stream: true,
          options: {
            temperature,
            num_ctx: 8192,
          },
        }),
      },
      180000 // 3 min timeout for long responses
    );

    if (!ollamaResponse.ok) {
      const errorText = await ollamaResponse.text();
      throw new Error(`Ollama error ${ollamaResponse.status}: ${errorText}`);
    }

    // Stream response back to client using SSE
    const readable = streamSSE(ollamaResponse.body);

    return new Response(readable, {
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no', // Disable Cloudflare buffering for SSE
      },
    });
  } catch (error) {
    // Return error as SSE
    const reader = new ReadableStream({
      start(controller) {
        controller.enqueue(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        controller.enqueue('data: [DONE]\n\n');
        controller.close();
      },
    });

    return new Response(reader, {
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no',
      },
      status: 502,
    });
  }
}

async function handleProxy(request, pathname, ollamaUrl) {
  try {
    const ollamaResponse = await fetchWithTimeout(
      ollamaUrl + pathname,
      {
        method: request.method,
        headers: { 'Content-Type': 'application/json' },
        body: request.method !== 'GET' ? await request.text() : undefined,
      },
      30000
    );

    return new Response(ollamaResponse.body, {
      status: ollamaResponse.status,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': ollamaResponse.headers.get('content-type') || 'application/json',
      },
    });
  } catch (error) {
    return jsonResponse({ error: error.message }, 502);
  }
}

/**
 * Convert a readable stream of Ollama JSON lines to SSE format
 */
function streamSSE(stream) {
  const decoder = new TextDecoder();
  let buffer = '';

  return new ReadableStream({
    async start(controller) {
      try {
        const reader = stream.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            controller.enqueue('data: [DONE]\n\n');
            controller.close();
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const parsed = JSON.parse(line);
              if (parsed.message?.content) {
                controller.enqueue(`data: ${JSON.stringify({ content: parsed.message.content })}\n\n`);
              }
              if (parsed.done) {
                controller.enqueue('data: [DONE]\n\n');
              }
            } catch {
              // Skip non-JSON lines
            }
          }
        }
      } catch (error) {
        controller.enqueue(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        controller.enqueue('data: [DONE]\n\n');
        controller.close();
      }
    },
  });
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
    },
  });
}

async function fetchWithTimeout(url, options, timeoutMs = 30000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * PAWS Pages Function - Ollama Chat Proxy
 * Deployed at /api/chat on Cloudflare Pages
 */

const SYSTEM_PROMPT = `Anda adalah AeroXlaw, asisten AI personal untuk Bos Andiie.
Anda profesional, kompeten, dan berbicara dalam bahasa Indonesia yang sopan namun akrab.
Anda ahli dalam pemrograman, manajemen proyek, dan otomasi.
Jawab dengan jelas, ringkas, dan langsung pada intinya.`;

export const onRequest = async ({ request, env }) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders, status: 204 });
  }

  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  const body = await request.json();
  const { messages, model = 'qwen3.6:27b', temperature = 0.7 } = body;

  const ollamaMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.filter(m => m.role !== 'system'),
  ];

  const ollamaUrl = env.OLLAMA_BASE_URL || 'https://ebooks-personal-surprising-historical.trycloudflare.com';

  try {
    const ollamaResponse = await fetch(`${ollamaUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: ollamaMessages,
        stream: true,
        options: { temperature, num_ctx: 8192 },
      }),
    });

    if (!ollamaResponse.ok) {
      const errorText = await ollamaResponse.text();
      const reader = new ReadableStream({
        start(controller) {
          controller.enqueue(`data: ${JSON.stringify({ error: `Ollama error ${ollamaResponse.status}: ${errorText}` })}\n\n`);
          controller.enqueue('data: [DONE]\n\n');
          controller.close();
        },
      });
      return new Response(reader, {
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'X-Accel-Buffering': 'no',
        },
        status: 502,
      });
    }

    // Stream SSE to client
    const stream = streamSSE(ollamaResponse.body);

    return new Response(stream, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    const reader = new ReadableStream({
      start(controller) {
        controller.enqueue(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        controller.enqueue('data: [DONE]\n\n');
        controller.close();
      },
    });
    return new Response(reader, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no',
      },
      status: 502,
    });
  }
};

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
              // Skip non-JSON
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

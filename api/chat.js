import 'dotenv/config';

const OLLAMA_BASE = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

export const config = {
  maxDuration: 30,
};

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  try {
    const body = await req.json();
    const { session_id, messages, model = 'qwen3.6:27b', temperature = 0.7 } = body;

    if (!session_id || !messages) {
      return new Response(JSON.stringify({ error: 'session_id and messages are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const systemPrompt = `Anda adalah AeroXlaw, asisten AI personal untuk Bos Andiie.
Anda profesional, kompeten, dan berbicara dalam bahasa Indonesia yang sopan namun akrab.
Anda ahli dalam pemrograman, manajemen proyek, dan otomasi.
Jawab dengan jelas, ringkas, dan langsung pada intinya.`;

    const ollamaMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.filter(m => m.role !== 'system'),
    ];

    const response = await fetch(`${OLLAMA_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: ollamaMessages,
        stream: true,
        options: { temperature, num_ctx: 8192 },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(`data: ${JSON.stringify({ error: errorText })}\n\n`);
          controller.enqueue('data: [DONE]\n\n');
          controller.close();
        },
      });
      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = '';

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');
            for (const line of lines) {
              if (!line.trim()) continue;
              try {
                const parsed = JSON.parse(line);
                if (parsed.message?.content) {
                  fullContent += parsed.message.content;
                  controller.enqueue(`data: ${JSON.stringify({ content: parsed.message.content })}\n\n`);
                }
              } catch {
                // ignore
              }
            }
          }
        } finally {
          controller.enqueue('data: [DONE]\n\n');
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('[PAWS] Chat API error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

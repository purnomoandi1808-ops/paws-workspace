/**
 * POST /api/chat
 *
 * Receives a chat message, saves it to Supabase,
 * forwards the conversation to the AI model (Ollama),
 * and streams the response back as SSE.
 */

import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const OLLAMA_BASE = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

router.post('/', async (req, res) => {
  try {
    const { session_id, messages, model = 'qwen3.6:27b', temperature = 0.7, stream = true } = req.body;

    if (!session_id || !messages) {
      return res.status(400).json({ error: 'session_id and messages are required' });
    }

    // Build the system prompt
    const systemPrompt = `Anda adalah AeroXlaw, asisten AI personal untuk Bos Andiie.
Anda profesional, kompeten, dan berbicara dalam bahasa Indonesia yang sopan namun akrab.
Anda ahli dalam pemrograman, manajemen proyek, dan otomasi.
Jawab dengan jelas, ringkas, dan langsung pada intinya.`;

    // Prepare messages for Ollama
    const ollamaMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.filter(m => m.role !== 'system'),
    ];

    // Stream response to client using SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Use AbortController for timeout
    const controller = new AbortController();
    const timeoutMs = parseInt(process.env.OLLAMA_TIMEOUT_MS) || 120000; // 2 min default
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const ollamaUrl = `${OLLAMA_BASE}/api/chat`;

    const response = await fetch(ollamaUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: ollamaMessages,
        stream: true,
        options: {
          temperature,
          num_ctx: 4096,
        },
      }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeoutId));

    if (!response.ok) {
      const errorText = await response.text();
      res.write(`data: ${JSON.stringify({ error: errorText })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
      return;
    }

    // Read and forward the stream
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = '';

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
            res.write(`data: ${JSON.stringify({ content: parsed.message.content })}\n\n`);
          }
        } catch {
          // Ignore parse errors in stream
        }
      }
    }

    // Save assistant message to Supabase
    try {
      await supabase
        .from('messages')
        .insert({
          session_id,
          role: 'assistant',
          content: fullContent,
          metadata: { model, tokens: fullContent.length },
        });
    } catch (dbErr) {
      console.error('[PAWS] Failed to save assistant message:', dbErr);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('[PAWS] Chat API error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

export default router;

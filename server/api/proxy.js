/**
 * Ollama Proxy Handler
 *
 * POST /api/proxy — Forward raw requests to Ollama API
 * Useful for direct model calls, embeddings, etc.
 */

import express from 'express';

const router = express.Router();

const OLLAMA_BASE = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

router.post('/', async (req, res) => {
  try {
    const { endpoint, ...body } = req.body;

    if (!endpoint) {
      return res.status(400).json({ error: 'endpoint is required (e.g., /api/chat, /api/generate)' });
    }

    const targetUrl = `${OLLAMA_BASE}${endpoint}`;

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: errorText });
    }

    // Forward the response (supports streaming)
    const contentType = response.headers.get('content-type');

    if (contentType && contentType.includes('text/event-stream')) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(decoder.decode(value, { stream: true }));
      }
      res.end();
    } else {
      const data = await response.json();
      res.json(data);
    }
  } catch (error) {
    console.error('[PAWS] Proxy error:', error);
    res.status(502).json({ error: 'Failed to reach Ollama API' });
  }
});

export default router;

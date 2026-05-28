/**
 * PAWS — Backend API Server
 * Entry point for Node.js API routes
 *
 * This server handles:
 * - POST /api/chat    — Send message, stream AI response
 * - GET  /api/sessions — List user sessions
 * - POST /api/sessions — Create new session
 * - POST /api/proxy    — Proxy to Ollama API
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import chatRoutes from './api/chat.js';
import sessionRoutes from './api/sessions.js';
import proxyRoutes from './api/proxy.js';

const app = express();
const PORT = process.env.PORT || 8081;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/chat', chatRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/proxy', proxyRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'PAWS API', timestamp: new Date().toISOString() });
});

// Start server
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[PAWS] API server running on http://localhost:${PORT}`);
  });
}

export default app;

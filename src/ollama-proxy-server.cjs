// CORS-enabled Ollama proxy server
// Runs on port 11435, forwards to Ollama on port 11434 with proper CORS headers
// Usage: node src/ollama-proxy-server.js

const http = require('http');
const url = require('url');

const PORT = 11435;
const OLLAMA_HOST = 'localhost';
const OLLAMA_PORT = 11434;

const proxy = http.createServer(async (req, res) => {
  // Add CORS headers to every response
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url);

  const options = {
    hostname: OLLAMA_HOST,
    port: OLLAMA_PORT,
    path: parsedUrl.pathname + (parsedUrl.search || ''),
    method: req.method,
    headers: {
      ...req.headers,
      host: `${OLLAMA_HOST}:${OLLAMA_PORT}`,
    },
  };

  // Remove hop-by-hop headers
  delete options.headers['connection'];
  delete options.headers['host'];
  options.headers['host'] = `${OLLAMA_HOST}:${OLLAMA_PORT}`;

  const proxyReq = http.request(options, (proxyRes) => {
    // Forward status code
    res.writeHead(proxyRes.statusCode, {
      ...proxyRes.headers,
      'access-control-allow-origin': '*',
    });

    // Pipe the response
    proxyRes.pipe(res, { end: false });
    proxyRes.on('end', () => res.end());
  });

  proxyReq.on('error', (err) => {
    console.error('[Ollama Proxy] Error:', err.message);
    res.writeHead(502, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    });
    res.end(JSON.stringify({ error: 'Failed to reach Ollama: ' + err.message }));
  });

  // Pipe request body
  req.pipe(proxyReq, { end: true });
});

proxy.listen(PORT, () => {
  console.log(`Ollama CORS Proxy running on http://0.0.0.0:${PORT} → http://${OLLAMA_HOST}:${OLLAMA_PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[Ollama Proxy] Shutting down...');
  proxy.close();
  process.exit(0);
});

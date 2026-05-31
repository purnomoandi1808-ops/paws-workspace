// Direct test: send chat message via PAWS API → Ollama
const http = require('http');

const chatPayload = JSON.stringify({
  session_id: 'test-session-001',
  messages: [
    { role: 'user', content: 'Hai, jawab dalam 1 kalimat pendek saja. Kamu model apa?' }
  ],
  model: 'qwen3.6:27b',
  temperature: 0.7,
  stream: true
});

console.log('📤 Sending chat request to PAWS API...\n');

const req = http.request({
  hostname: 'localhost',
  port: 8081,
  path: '/api/chat',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(chatPayload)
  }
}, (res) => {
  console.log(`📥 Response: ${res.statusCode} ${res.statusMessage}`);
  console.log(`Content-Type: ${res.headers['content-type']}\n`);
  console.log('📜 Streaming response:\n');
  console.log('─'.repeat(50));
  
  let fullResponse = '';
  res.on('data', (chunk) => {
    const text = chunk.toString();
    const lines = text.split('\n');
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') {
          console.log('─'.repeat(50));
          console.log('\n✅ Stream complete!');
          console.log(`📊 Total response length: ${fullResponse.length} chars`);
          return;
        }
        try {
          const parsed = JSON.parse(data);
          if (parsed.content) {
            process.stdout.write(parsed.content);
            fullResponse += parsed.content;
          }
        } catch {
          process.stdout.write(data);
          fullResponse += data;
        }
      }
    }
  });
  
  res.on('error', (err) => console.error('Stream error:', err.message));
});

req.on('error', (err) => {
  console.error('❌ Request failed:', err.message);
  process.exit(1);
});

req.write(chatPayload);
req.end();

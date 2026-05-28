import useChatStore from '@/stores/chatStore';
import useSessionStore from '@/stores/sessionStore';

export async function sendChatMessage(sessionId, content, options = {}) {
  const { model = 'qwen3.6:27b', temperature = 0.7 } = options;

  // 1. Save user message
  await useChatStore.getState().addUserMessage(sessionId, content);

  // 2. Get conversation history
  const messages = useChatStore.getState().messages;
  const history = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  // 3. Prepare request body
  const body = {
    session_id: sessionId,
    messages: history,
    input: content,
    model,
    temperature,
    stream: true,
  };

  // 4. Start streaming
  useChatStore.getState().addAssistantMessage('');
  useChatStore.setState({ isStreaming: true });

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    useChatStore.getState().abortStreaming();
    throw new Error(errorText || 'Failed to get AI response');
  }

  // 5. Read SSE stream
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              useChatStore.getState().appendStreamingToken(parsed.content);
            }
          } catch {
            // Raw text token
            useChatStore.getState().appendStreamingToken(data);
          }
        }
      }
    }
  } finally {
    // 6. Finalize — save to DB
    await useChatStore.getState().finalizeStreaming(sessionId);
  }
}

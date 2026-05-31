import useChatStore from '@/stores/chatStore';
import { chatWithOllama } from '@/lib/ollama';

export async function sendChatMessage(sessionId, content, options = {}) {
  const { model = 'qwen3.6:27b', temperature = 0.7 } = options;

  // 1. Save user message to Supabase
  await useChatStore.getState().addUserMessage(sessionId, content);

  // 2. Get conversation history
  const messages = useChatStore.getState().messages;
  const history = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  // 3. Start streaming
  useChatStore.getState().addAssistantMessage('');
  useChatStore.setState({ isStreaming: true });

  // 4. Call Ollama directly via tunnel
  try {
    await chatWithOllama(
      history,
      // onToken callback — streams each token to the UI
      (token) => {
        useChatStore.getState().appendStreamingToken(token);
      },
      { model, temperature }
    );
  } catch (err) {
    useChatStore.getState().abortStreaming();
    // Add error message
    useChatStore.getState().addAssistantMessage(`⚠️ Error: ${err.message}`);
    throw err;
  }

  // 5. Finalize — save assistant response to DB
  await useChatStore.getState().finalizeStreaming(sessionId);
}

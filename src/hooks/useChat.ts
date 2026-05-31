import useChatStore from '@/stores/chatStore';
import useSessionStore from '@/stores/sessionStore';

export function useChat() {
  const sendMessage = async (content) => {
    const sessionId = useSessionStore.getState().activeSessionId;
    if (!sessionId) return;

    useChatStore.setState({ isLoading: true });

    try {
      await useChatStore.getState().sendChatTurn(sessionId, content);

      // Auto-generate session title from first user message
      const messages = useChatStore.getState().messages;
      if (messages.length <= 2) {
        const title = content.slice(0, 50) + (content.length > 50 ? '...' : '');
        useSessionStore.getState().updateSessionTitle(sessionId, title);
      }
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      useChatStore.setState({ isLoading: false });
    }
  };

  return { sendMessage };
}

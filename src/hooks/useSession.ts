import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import useSessionStore from '@/stores/sessionStore';
import useChatStore from '@/stores/chatStore';

export function useSession() {
  const { sessionId } = useParams();
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const setActiveSession = useSessionStore((s) => s.setActiveSession);

  useEffect(() => {
    if (sessionId && sessionId !== activeSessionId) {
      setActiveSession(sessionId);
      useChatStore.getState().fetchMessages(sessionId);
      useChatStore.getState().clearMessages();
    }
  }, [sessionId, activeSessionId]);

  return { activeSessionId: sessionId || activeSessionId };
}

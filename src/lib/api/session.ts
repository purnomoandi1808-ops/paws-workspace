import useSessionStore from '@/stores/sessionStore';

export async function fetchSessions() {
  await useSessionStore.getState().fetchSessions();
}

export async function createNewSession(title) {
  return useSessionStore.getState().createSession(title);
}

export async function deleteSession(sessionId) {
  return useSessionStore.getState().deleteSession(sessionId);
}

export async function updateSessionTitle(sessionId, title) {
  return useSessionStore.getState().updateSessionTitle(sessionId, title);
}

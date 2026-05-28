import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import useAuthStore from './authStore';

const useSessionStore = create((set, get) => ({
  sessions: [],
  activeSessionId: null,
  loading: false,

  fetchSessions: async () => {
    const user = useAuthStore.getState().user;
    if (!user) return;

    set({ loading: true });
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (!error) set({ sessions: data || [] });
    set({ loading: false });
  },

  createSession: async (title = 'New Chat') => {
    const user = useAuthStore.getState().user;
    if (!user) return null;

    const { data, error } = await supabase
      .from('sessions')
      .insert({ user_id: user.id, title })
      .select()
      .single();

    if (!error) {
      set((state) => ({
        sessions: [data, ...state.sessions],
        activeSessionId: data.id,
      }));
    }
    return data;
  },

  setActiveSession: (sessionId) => set({ activeSessionId: sessionId }),

  deleteSession: async (sessionId) => {
    const { error } = await supabase
      .from('sessions')
      .delete()
      .eq('id', sessionId);

    if (!error) {
      set((state) => ({
        sessions: state.sessions.filter((s) => s.id !== sessionId),
        activeSessionId:
          state.activeSessionId === sessionId
            ? state.sessions[0]?.id || null
            : state.activeSessionId,
      }));
    }
  },

  updateSessionTitle: async (sessionId, title) => {
    const { error } = await supabase
      .from('sessions')
      .update({ title, updated_at: new Date().toISOString() })
      .eq('id', sessionId);

    if (!error) {
      set((state) => ({
        sessions: state.sessions.map((s) =>
          s.id === sessionId ? { ...s, title, updated_at: new Date().toISOString() } : s
        ),
      }));
    }
  },

  togglePin: async (sessionId) => {
    const session = get().sessions.find((s) => s.id === sessionId);
    if (!session) return;

    const { error } = await supabase
      .from('sessions')
      .update({ is_pinned: !session.is_pinned })
      .eq('id', sessionId);

    if (!error) {
      set((state) => ({
        sessions: state.sessions.map((s) =>
          s.id === sessionId ? { ...s, is_pinned: !s.is_pinned } : s
        ),
      }));
    }
  },
}));

export default useSessionStore;

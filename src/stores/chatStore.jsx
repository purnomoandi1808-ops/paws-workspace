import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import { chatWithOllama } from '@/lib/ollama';
import useSettingsStore from './settingsStore';

const useChatStore = create((set, get) => ({
  messages: [],
  isLoading: false,
  isStreaming: false,
  currentAssistantMessage: null,

  fetchMessages: async (sessionId) => {
    if (!sessionId) return;

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (!error) set({ messages: data || [] });
  },

  addUserMessage: async (sessionId, content) => {
    const { data: message, error } = await supabase
      .from('messages')
      .insert({ session_id: sessionId, role: 'user', content })
      .select()
      .single();

    if (!error) {
      set((state) => ({
        messages: [...state.messages, message],
      }));
    }
    return message;
  },

  addAssistantMessage: (content, metadata = {}) => {
    set({
      currentAssistantMessage: {
        role: 'assistant',
        content,
        metadata,
        is_temporary: true,
      },
    });
  },

  appendStreamingToken: (token) => {
    set((state) => {
      if (!state.currentAssistantMessage) return state;
      return {
        currentAssistantMessage: {
          ...state.currentAssistantMessage,
          content: state.currentAssistantMessage.content + token,
        },
      };
    });
  },

  finalizeStreaming: async (sessionId) => {
    const { currentAssistantMessage } = get();
    if (!currentAssistantMessage) return;

    const { data: message, error } = await supabase
      .from('messages')
      .insert({
        session_id: sessionId,
        role: 'assistant',
        content: currentAssistantMessage.content,
        metadata: currentAssistantMessage.metadata || {},
      })
      .select()
      .single();

    if (!error) {
      set((state) => ({
        messages: [...state.messages, message],
        currentAssistantMessage: null,
        isStreaming: false,
      }));
    }
  },

  abortStreaming: () => set({ currentAssistantMessage: null, isStreaming: false }),

  clearMessages: () => set({ messages: [], currentAssistantMessage: null }),

  // Send a complete chat turn: user msg → Ollama → assistant msg → DB
  sendChatTurn: async (sessionId, content) => {
    const settings = useSettingsStore.getState();

    // 1. Save user message
    await get().addUserMessage(sessionId, content);

    // 2. Get conversation history
    const messages = get().messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // 3. Start streaming UI
    get().addAssistantMessage('');
    set({ isStreaming: true });

    try {
      // 4. Call Ollama directly
      await chatWithOllama(
        messages,
        (token) => {
          get().appendStreamingToken(token);
        },
        {
          model: settings.aiModel || 'qwen3.6:27b',
          temperature: settings.temperature || 0.7,
        }
      );
    } catch (err) {
      get().abortStreaming();
      get().addAssistantMessage(`⚠️ Error: ${err.message}\n\nPastikan Cloudflare Tunnel (cloudflared) masih berjalan.`);
      throw err;
    }

    // 5. Save to DB
    await get().finalizeStreaming(sessionId);
  },
}));

export default useChatStore;

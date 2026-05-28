import { useEffect, useRef } from 'react';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import Header from '../layout/Header';
import useChatStore from '@/stores/chatStore';
import useSessionStore from '@/stores/sessionStore';
import { useChat } from '@/hooks/useChat';
import { useSession } from '@/hooks/useSession';
import { Brain } from 'lucide-react';

function ChatWindow() {
  const { activeSessionId } = useSession();
  const { sendMessage } = useChat();

  const messages = useChatStore((s) => s.messages);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const isLoading = useChatStore((s) => s.isLoading);

  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Fetch sessions on mount
  useEffect(() => {
    useSessionStore.getState().fetchSessions();
  }, []);

  const handleSubmit = async (content) => {
    if (!content.trim() || isLoading || !activeSessionId) return;
    await sendMessage(content.trim());
  };

  // Empty state
  if (!activeSessionId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background">
        <div className="text-center max-w-md px-8">
          <div className="relative mx-auto w-20 h-20 mb-6">
            <div className="absolute inset-0 bg-accent/20 rounded-full animate-pulse" />
            <div className="relative flex items-center justify-center w-full h-full">
              <Brain className="w-10 h-10 text-accent" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-3 bg-gradient-to-r from-accent to-pink-500 bg-clip-text text-transparent">
            Personal AI Workspace
          </h1>
          <p className="text-text-secondary mb-8">
            Mulai percakapan baru untuk berbicara dengan AI assistant Anda.
            Seluruh riwayat tersimpan di cloud.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
            {[
              { icon: '💻', text: 'Buat kode & debug program' },
              { icon: '📊', text: 'Analisis data & visualisasi' },
              { icon: '✍️', text: 'Tulis konten & dokumen' },
              { icon: '🔧', text: 'Kelola proyek & otomasi' },
            ].map((item, i) => (
              <button
                key={i}
                onClick={() => handleSubmit(item.text)}
                className="p-4 text-left bg-surface border border-border rounded-xl
                  hover:border-accent/50 hover:bg-surface-hover transition-all
                  group
                "
              >
                <span className="text-xl mb-2 block">{item.icon}</span>
                <span className="text-sm text-text-secondary group-hover:text-text-primary">
                  {item.text}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Chat state with messages
  return (
    <div className="flex-1 flex flex-col min-w-0">
      <MessageList />
      <div className="p-4 pb-6">
        <ChatInput onSubmit={handleSubmit} disabled={isLoading} />
      </div>
    </div>
  );
}

export default ChatWindow;

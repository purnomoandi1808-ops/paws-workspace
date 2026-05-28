import MessageBubble from './MessageBubble';
import useChatStore from '@/stores/chatStore';

function MessageList() {
  const messages = useChatStore((s) => s.messages);
  const currentAssistantMessage = useChatStore((s) => s.currentAssistantMessage);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* System welcome */}
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-glow mb-4">
              <span className="text-2xl">🧠</span>
            </div>
            <p className="text-text-secondary text-sm">
              Siap membantu. Apa yang bisa saya kerjakan hari ini?
            </p>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, i) => (
          <MessageBubble key={msg.id || i} message={msg} />
        ))}

        {/* Streaming message (not yet saved) */}
        {currentAssistantMessage && (
          <MessageBubble
            message={{
              ...currentAssistantMessage,
              is_streaming: true,
            }}
          />
        )}
      </div>
    </div>
  );
}

export default MessageList;

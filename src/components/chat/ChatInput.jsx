import { useState } from 'react';
import { Send, Loader2, Paperclip, StopCircle } from 'lucide-react';
import TextareaAutosize from 'react-textarea-autosize';
import useChatStore from '@/stores/chatStore';

function ChatInput({ onSubmit, disabled = false }) {
  const [input, setInput] = useState('');
  const isStreaming = useChatStore((s) => s.isStreaming);
  const abortStreaming = useChatStore((s) => s.abortStreaming);

  const handleSubmit = () => {
    if (!input.trim() || disabled) return;
    onSubmit(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Disclaimer */}
      <p className="text-center text-xs text-text-muted mb-3">
        AI dapat membuat kesalahan. Verifikasi informasi penting.
      </p>

      <div className="relative flex items-end bg-surface border border-border rounded-2xl
        focus-within:border-accent/50 focus-within:shadow-glow transition-all p-2
      ">
        {/* Attach button (future) */}
        <button
          className="p-2 rounded-lg hover:bg-surface-hover text-text-muted hover:text-text-primary
            transition-colors flex-shrink-0 mb-0.5
          "
          title="Lampirkan file (coming soon)"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        {/* Textarea */}
        <TextareaAutosize
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ketik pesan Anda..."
          disabled={disabled}
          maxRows={8}
          className="flex-1 bg-transparent px-2 py-2 text-text-primary
            placeholder:text-text-muted resize-none outline-none text-base
            disabled:opacity-50
          "
        />

        {/* Send / Stop button */}
        <button
          onClick={isStreaming ? abortStreaming : handleSubmit}
          disabled={isStreaming && !input}
          className={`p-2.5 rounded-xl transition-all flex-shrink-0 mb-0.5
            ${isStreaming
              ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
              : input.trim()
                ? 'bg-accent text-white hover:bg-accent-hover shadow-glow'
                : 'bg-surface-hover text-text-muted'
            }
          `}
          title={isStreaming ? 'Stop' : 'Send'}
        >
          {isStreaming ? (
            <StopCircle className="w-4.5 h-4.5" />
          ) : disabled ? (
            <Loader2 className="w-4.5 h-4.5 animate-spin" />
          ) : (
            <Send className="w-4.5 h-4.5" />
          )}
        </button>
      </div>
    </div>
  );
}

export default ChatInput;

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';
import StreamingText from './StreamingText';

function MessageBubble({ message }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isStreaming = message.is_streaming;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isUser) {
    return (
      <div className="flex justify-end animate-fade-in">
        <div className="max-w-[80%] group">
          <div className="px-4 py-3 bg-user-bubble border border-border rounded-2xl rounded-br-sm">
            <p className="text-text-primary whitespace-pre-wrap leading-relaxed">
              {message.content}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // AI message
  return (
    <div className="flex gap-3 animate-fade-in">
      {/* AI Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-accent to-pink-500
        flex items-center justify-center text-white text-xs font-bold mt-1
      ">
        AI
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 max-w-[85%]">
        <div className="group">
          {isStreaming ? (
            <StreamingText text={message.content} />
          ) : (
            <MarkdownRenderer content={message.content} />
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-2 py-1 text-xs text-text-muted
                hover:text-text-primary hover:bg-surface-hover rounded transition-colors
              "
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MessageBubble;

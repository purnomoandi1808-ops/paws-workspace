import { useState } from 'react';
import { MoreHorizontal, Trash2, Pin, PinOff, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import useSessionStore from '@/stores/sessionStore';

function SidebarSession({ session, isActive, onNavigate, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const togglePin = useSessionStore((s) => s.togglePin);

  const timeLabel = session.updated_at
    ? format(new Date(session.updated_at), 'MMM d, HH:mm')
    : '';

  return (
    <div className="relative group">
      <div
        onClick={() => onNavigate(session.id)}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer
          transition-colors text-sm
          ${isActive
            ? 'bg-surface-hover text-text-primary border-l-2 border-accent'
            : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary border-l-2 border-transparent'
          }
        `}
      >
        <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-60" />
        <div className="flex-1 min-w-0">
          <p className="truncate font-medium">{session.title}</p>
          {timeLabel && (
            <p className="text-xs text-text-muted mt-0.5">{timeLabel}</p>
          )}
        </div>

        {/* Hover actions */}
        <div className="relative flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); togglePin(session.id); }}
            className="p-1 rounded hover:bg-surface-raised text-text-muted hover:text-text-primary transition-colors"
            title={session.is_pinned ? 'Unpin' : 'Pin'}
          >
            {session.is_pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-1 rounded hover:bg-red-900/30 text-text-muted hover:text-red-400 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default SidebarSession;

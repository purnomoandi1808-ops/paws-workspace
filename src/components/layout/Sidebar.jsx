import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MessageSquarePlus,
  Search,
  Settings,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Menu,
  Brain,
  LogOut,
} from 'lucide-react';
import useSessionStore from '@/stores/sessionStore';
import useUiStore from '@/stores/uiStore';
import useAuthStore from '@/stores/authStore';
import SidebarSession from './SidebarSession';
import { formatDistanceToNow } from 'date-fns';

function Sidebar() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

  const sessions = useSessionStore((s) => s.sessions);
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const createSession = useSessionStore((s) => s.createSession);
  const deleteSession = useSessionStore((s) => s.deleteSession);
  const fetchSessions = useSessionStore((s) => s.fetchSessions);

  const logout = useAuthStore((s) => s.logout);

  // Filter by search
  const filtered = sessions.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase())
  );

  // Split pinned and regular
  const pinned = filtered.filter((s) => s.is_pinned);
  const regular = filtered.filter((s) => !s.is_pinned);

  return (
    <aside
      className={`flex flex-col h-full bg-surface border-r border-border sidebar-transition
        ${sidebarOpen ? 'w-72' : 'w-0'}
      `}
      style={{ minWidth: sidebarOpen ? '280px' : '0', overflow: 'hidden' }}
    >
      {/* ---- Header ---- */}
      <div className="p-4 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2">
          <Brain className="w-6 h-6 text-accent" />
          <span className="font-semibold text-lg">PAWS</span>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-1 rounded hover:bg-surface-hover transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-text-secondary" />
        </button>
      </div>

      {/* ---- New Chat Button ---- */}
      <div className="p-3">
        <button
          onClick={async () => {
            const session = await createSession();
            if (session) navigate(`/chat/${session.id}`);
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3
            bg-accent hover:bg-accent-hover text-white rounded-xl
            font-medium transition-all shadow-glow hover:shadow-lg
          "
        >
          <MessageSquarePlus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      {/* ---- Search ---- */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chats..."
            className="w-full pl-9 pr-3 py-2 bg-surface-hover border border-border
              rounded-lg text-sm text-text-primary placeholder:text-text-muted
              focus:outline-none focus:border-accent transition-colors
            "
          />
        </div>
      </div>

      {/* ---- Session List ---- */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {pinned.length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-text-muted px-3 mb-1 uppercase tracking-wide">
              Pinned
            </p>
            {pinned.map((session) => (
              <SidebarSession
                key={session.id}
                session={session}
                isActive={session.id === activeSessionId}
                onNavigate={(id) => navigate(`/chat/${id}`)}
                onDelete={() => setConfirmDelete(session.id)}
              />
            ))}
          </div>
        )}

        {regular.length > 0 && (
          <div>
            {!search && (
              <p className="text-xs text-text-muted px-3 mb-1 uppercase tracking-wide">
                Recent
              </p>
            )}
            {regular.map((session) => (
              <SidebarSession
                key={session.id}
                session={session}
                isActive={session.id === activeSessionId}
                onNavigate={(id) => navigate(`/chat/${id}`)}
                onDelete={() => setConfirmDelete(session.id)}
              />
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="text-center py-8 text-text-muted">
            <MessageSquarePlus className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No chats yet</p>
          </div>
        )}
      </div>

      {/* ---- Footer ---- */}
      <div className="p-3 border-t border-border space-y-1">
        <Link
          to="/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-lg
            hover:bg-surface-hover text-text-secondary hover:text-text-primary
            transition-colors text-sm
          "
        >
          <Settings className="w-4 h-4" />
          Settings
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg
            hover:bg-red-900/20 text-text-secondary hover:text-red-400
            transition-colors text-sm
          "
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

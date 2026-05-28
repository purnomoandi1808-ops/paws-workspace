// Header component — optional top bar
import { ChevronRight, Brain } from 'lucide-react';
import useUiStore from '@/stores/uiStore';
import useSessionStore from '@/stores/sessionStore';

function Header() {
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const sessions = useSessionStore((s) => s.sessions);
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const activeSession = sessions.find((s) => s.id === activeSessionId);

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface/50 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        {!sidebarOpen && (
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg hover:bg-surface-hover transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-text-secondary" />
          </button>
        )}
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-accent" />
          <span className="font-medium text-sm text-text-secondary">
            {activeSession?.title || 'PAWS Workspace'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Model indicator */}
        <span className="px-2 py-0.5 text-xs rounded-full bg-accent-glow text-accent font-medium">
          AI Active
        </span>
      </div>
    </header>
  );
}

export default Header;

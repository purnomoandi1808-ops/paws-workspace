import { Outlet } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import useUiStore from '@/stores/uiStore';

function AppLayout() {
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <main
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          sidebarOpen ? '' : 'ml-0'
        }`}
      >
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;

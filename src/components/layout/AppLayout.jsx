import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import TopBar from './TopBar.jsx';
import { useBackendStatus } from '../../hooks/useBackendStatus.js';
import { INITIAL_INCIDENTS } from '../../utils/demoData.js';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const backendStatus = useBackendStatus(30000);
  const activeIncidentsCount = INITIAL_INCIDENTS.filter((i) => i.status !== 'Resolved').length;

  return (
    <div className="min-h-screen flex bg-[#070D19] text-slate-100">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        backendStatus={backendStatus}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onMenuClick={() => setSidebarOpen(true)}
          backendStatus={backendStatus}
          activeIncidentsCount={activeIncidentsCount}
        />
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          <div className="max-w-[1440px] mx-auto space-y-6">
            <Outlet context={{ backendStatus }} />
          </div>
        </main>
      </div>
    </div>
  );
}

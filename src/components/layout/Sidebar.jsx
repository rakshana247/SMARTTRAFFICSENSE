import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Video,
  Camera,
  AlertTriangle,
  Route,
  CloudRain,
  BarChart3,
  Settings,
  X,
  Server,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/monitoring', label: 'Live Monitoring', icon: Video },
  { to: '/cameras', label: 'Camera Management', icon: Camera },
  { to: '/incidents', label: 'Incident Management', icon: AlertTriangle },
  { to: '/routing', label: 'Route Optimisation', icon: Route },
  { to: '/weather', label: 'Weather & Roads', icon: CloudRain },
  { to: '/analytics', label: 'Traffic Analytics', icon: BarChart3 },
  { to: '/settings', label: 'System Settings', icon: Settings },
];

export default function Sidebar({ open, onClose, backendStatus }) {
  const { connected, checking, baseUrl } = backendStatus;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B1220] border-r border-slate-800/90 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 px-5 flex items-center justify-between border-b border-slate-800/90 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded bg-sky-500/15 border border-sky-500/40 flex items-center justify-center text-sky-400 shrink-0">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2">
                <path d="M4 17l6-6 4 4 6-8" />
                <circle cx="20" cy="7" r="1.5" className="fill-current" />
              </svg>
            </div>
            <span className="font-display font-bold text-sm tracking-tight text-slate-100 whitespace-nowrap truncate">
              Smart TrafficSense
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-sky-500/12 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/90 bg-[#070D19]/70 shrink-0">
          <div className="flex items-start gap-2.5">
            <Server
              className={`w-4 h-4 mt-0.5 shrink-0 ${
                connected ? 'text-emerald-400' : 'text-amber-400'
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-slate-200">
                {checking
                  ? 'Checking FastAPI...'
                  : connected
                  ? 'FastAPI Connected'
                  : 'FastAPI Offline · Demo Mode'}
              </div>
              <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5" title={baseUrl}>
                {baseUrl || 'http://localhost:8000'}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

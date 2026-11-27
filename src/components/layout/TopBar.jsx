import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  MapPin,
  User,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  WifiOff,
} from 'lucide-react';
import { INITIAL_CAMERAS, INITIAL_INCIDENTS, CHENNAI_JUNCTIONS } from '../../utils/demoData.js';

export default function TopBar({ onMenuClick, backendStatus, activeIncidentsCount = 0 }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    INITIAL_CAMERAS.forEach((cam) => {
      if (
        cam.id.toLowerCase().includes(q) ||
        cam.name.toLowerCase().includes(q) ||
        cam.location.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'Camera',
          label: `${cam.id} · ${cam.name}`,
          to: '/cameras',
        });
      }
    });

    INITIAL_INCIDENTS.forEach((inc) => {
      if (
        inc.id.toLowerCase().includes(q) ||
        inc.category.toLowerCase().includes(q) ||
        inc.roadName.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'Incident',
          label: `${inc.id} · ${inc.category} (${inc.roadName})`,
          to: '/incidents',
        });
      }
    });

    CHENNAI_JUNCTIONS.forEach((junc) => {
      if (junc.name.toLowerCase().includes(q)) {
        results.push({
          type: 'Junction',
          label: junc.name,
          to: '/routing',
        });
      }
    });

    return results.slice(0, 6);
  }, [searchQuery]);

  const unconfirmedAlerts = INITIAL_INCIDENTS.filter((i) => i.status !== 'Resolved').slice(0, 4);

  return (
    <header className="h-14 bg-[#0B1220] border-b border-slate-800/90 px-4 lg:px-6 flex items-center justify-between gap-4 shrink-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5 text-xs text-slate-300 whitespace-nowrap shrink-0">
          <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span className="font-medium text-slate-100">Chennai, India</span>
          <span className="hidden sm:inline text-slate-500">· Anna Salai Corridor</span>
        </div>
      </div>

      <div className="relative flex-1 max-w-md hidden md:block">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
            placeholder="Search cameras, incidents, or Anna Salai junctions..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-[#070D19] border border-slate-800 rounded-md text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
            aria-label="Search traffic operations"
          />
        </div>

        {searchFocused && searchQuery.trim() !== '' && (
          <div className="absolute left-0 right-0 mt-1.5 bg-[#0F172A] border border-slate-700 rounded-md shadow-xl overflow-hidden z-50">
            {searchResults.length === 0 ? (
              <div className="px-3 py-2.5 text-xs text-slate-400">
                No matching cameras, incidents, or junctions.
              </div>
            ) : (
              <ul>
                {searchResults.map((item, idx) => (
                  <li key={`${item.type}-${idx}`}>
                    <button
                      type="button"
                      onMouseDown={() => {
                        navigate(item.to);
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-slate-200 truncate">{item.label}</span>
                      <span className="text-[11px] font-mono text-sky-400 shrink-0">{item.type}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => backendStatus.refresh()}
          title={`Click to re-check FastAPI backend (${backendStatus.baseUrl})`}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-800 bg-[#070D19] hover:border-slate-700 text-xs transition-colors cursor-pointer whitespace-nowrap"
        >
          {backendStatus.checking ? (
            <RefreshCw className="w-3.5 h-3.5 text-sky-400 animate-spin" />
          ) : backendStatus.connected ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-amber-400" />
          )}
          <span className={backendStatus.connected ? 'text-emerald-400' : 'text-amber-400'}>
            {backendStatus.connected ? 'API Online' : 'Demo Mode'}
          </span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            className="relative p-2 rounded-md border border-slate-800 bg-[#070D19] text-slate-300 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
            aria-label="Active incident notifications"
          >
            <Bell className="w-4 h-4" />
            {activeIncidentsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded bg-red-600 text-[10px] font-mono font-semibold text-white flex items-center justify-center tabular-nums">
                {activeIncidentsCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#0F172A] border border-slate-700 rounded-md shadow-2xl z-50">
              <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-100">Active Operations Alerts</span>
                <span className="text-[11px] font-mono text-amber-400">Sample Data</span>
              </div>
              <div className="divide-y divide-slate-800/80 max-h-64 overflow-y-auto">
                {unconfirmedAlerts.map((alert) => (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('/incidents');
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-slate-800/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-200 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        {alert.category}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">{alert.severity}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 truncate">{alert.roadName}</p>
                  </button>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-slate-800 bg-[#0B1220]">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/incidents');
                  }}
                  className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  Open Incident Queue →
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-md border border-slate-800 bg-[#070D19] hover:border-slate-700 transition-colors cursor-pointer"
            aria-label="Operator profile"
          >
            <div className="w-6 h-6 rounded bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-300">
              <User className="w-3.5 h-3.5" />
            </div>
            <span className="hidden sm:inline text-xs font-medium text-slate-200 whitespace-nowrap">
              Traffic Operator
            </span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-[#0F172A] border border-slate-700 rounded-md shadow-2xl z-50 p-3">
              <div className="text-xs font-semibold text-slate-100">Chennai TMC Operator</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Zone: Anna Salai Arterial</div>
              <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  Backend Settings
                </button>
                <span className="text-[11px] font-mono text-slate-500">Shift A</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

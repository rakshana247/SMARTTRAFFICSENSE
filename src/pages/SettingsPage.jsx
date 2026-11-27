import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, RefreshCw, Server, WifiOff } from 'lucide-react';
import { getApiBaseUrl, setApiBaseUrl } from '../services/api.js';
import SectionHeader from '../components/common/SectionHeader.jsx';

const ENDPOINT_CONTRACT = [
  { method: 'GET', path: '/health', purpose: 'FastAPI health & SQLite readiness probe' },
  { method: 'GET', path: '/api/traffic/overview', purpose: 'Aggregated KPIs & density time series' },
  { method: 'GET', path: '/api/traffic/stream/{camera_id}', purpose: 'OpenCV MJPEG annotated YOLO11n stream' },
  { method: 'POST', path: '/api/traffic/upload', purpose: 'Upload traffic video for ByteTrack processing' },
  { method: 'GET/POST/PUT/DELETE', path: '/api/cameras', purpose: 'Camera CRUD persisted in SQLite' },
  { method: 'GET/POST/PATCH', path: '/api/incidents', purpose: 'Incident detection queue & operator confirmation' },
  { method: 'POST', path: '/api/routing/optimize', purpose: 'OSMnx + NetworkX congestion-aware routing' },
  { method: 'GET', path: '/api/weather/road-conditions', purpose: 'Road surface & waterlogging reports' },
  { method: 'GET', path: '/api/analytics/summary', purpose: 'Historical traffic metrics from SQLite' },
];

export default function SettingsPage() {
  const { backendStatus } = useOutletContext();
  const [apiUrlInput, setApiUrlInput] = useState(getApiBaseUrl());
  const [urlError, setUrlError] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  const handleSaveUrl = async (e) => {
    e.preventDefault();
    const trimmed = apiUrlInput.trim();
    if (!trimmed) {
      setUrlError('Backend URL cannot be empty.');
      return;
    }
    try {
      new URL(trimmed);
    } catch {
      setUrlError('Enter a valid URL including http:// or https:// (e.g., http://localhost:8000).');
      return;
    }

    setUrlError('');
    setApiBaseUrl(trimmed);
    const res = await backendStatus.refresh();
    setSaveNotice(
      res.connected
        ? `Saved and connected to FastAPI at ${res.baseUrl}.`
        : `Saved ${res.baseUrl}. FastAPI is currently unreachable (${res.error}).`
    );
  };

  const handleResetDefault = async () => {
    setApiBaseUrl('');
    const defaultUrl = getApiBaseUrl();
    setApiUrlInput(defaultUrl);
    setUrlError('');
    await backendStatus.refresh();
    setSaveNotice(`Reset API base URL to environment default (${defaultUrl}).`);
  };

  const handleClearLocalDemoState = () => {
    window.localStorage.removeItem('trafficsense_local_cameras_v1');
    window.localStorage.removeItem('trafficsense_local_incidents_v1');
    setSaveNotice('Cleared locally stored camera and incident edits. Reload pages to restore initial Anna Salai demo data.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-display font-semibold text-slate-100 tracking-tight">
          System Settings & Backend Integration
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure the Python FastAPI endpoint and inspect planned service contracts
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-6 bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
          <SectionHeader
            title="Python FastAPI Connection"
            subtitle="Configured via VITE_API_BASE_URL or local browser override"
          />

          <div className="flex items-center justify-between p-3.5 rounded-md bg-[#0B1220] border border-slate-800">
            <div className="flex items-center gap-2.5 text-xs">
              {backendStatus.connected ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <div>
                <div className="font-medium text-slate-100">
                  {backendStatus.connected ? 'FastAPI Backend Connected' : 'FastAPI Backend Offline'}
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                  Target: {backendStatus.baseUrl}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => backendStatus.refresh()}
              disabled={backendStatus.checking}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-700 rounded text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${backendStatus.checking ? 'animate-spin' : ''}`} />
              <span>Test Health</span>
            </button>
          </div>

          <form onSubmit={handleSaveUrl} className="space-y-3 text-xs">
            <div>
              <label htmlFor="api-base-url" className="block text-slate-300 font-medium mb-1">
                FastAPI Base URL
              </label>
              <input
                id="api-base-url"
                type="text"
                value={apiUrlInput}
                onChange={(e) => setApiUrlInput(e.target.value)}
                placeholder="http://localhost:8000"
                className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 font-mono focus:outline-none focus:border-sky-500"
              />
              {urlError && <p className="text-red-400 text-[11px] mt-1">{urlError}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-sky-500 text-slate-950 font-semibold hover:bg-sky-400 transition-colors cursor-pointer"
              >
                Save & Probe Backend
              </button>
              <button
                type="button"
                onClick={handleResetDefault}
                className="px-4 py-2 rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Reset to .env Default
              </button>
              <button
                type="button"
                onClick={handleClearLocalDemoState}
                className="px-4 py-2 rounded-md border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                Reset Local Demo Edits
              </button>
            </div>
          </form>

          {saveNotice && (
            <div className="p-3 rounded bg-[#0B1220] border border-slate-700 text-xs text-sky-300">
              {saveNotice}
            </div>
          )}
        </div>

        <div className="xl:col-span-6 bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
          <SectionHeader
            title="Planned FastAPI Endpoint Contracts"
            subtitle="Expected REST and MJPEG endpoints for backend integration"
          />

          <div className="divide-y divide-slate-800/80 text-xs">
            {ENDPOINT_CONTRACT.map((ep) => (
              <div key={ep.path} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div className="flex items-center gap-2 font-mono">
                  <Server className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span className="text-sky-300 font-medium">{ep.method}</span>
                  <span className="text-slate-200">{ep.path}</span>
                </div>
                <span className="text-[11px] text-slate-400">{ep.purpose}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

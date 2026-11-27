import { useEffect, useMemo, useState } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import {
  confirmIncident,
  fetchIncidents,
  reportIncident,
  resolveIncident,
} from '../services/incidentService.js';
import { fetchCameras } from '../services/cameraService.js';
import IncidentList from '../components/incidents/IncidentList.jsx';
import IncidentDetailPanel from '../components/incidents/IncidentDetailPanel.jsx';
import ReportIncidentModal from '../components/incidents/ReportIncidentModal.jsx';
import DataSourceTag from '../components/common/DataSourceTag.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function IncidentManagementPage() {
  const [incidents, setIncidents] = useState([]);
  const [cameras, setCameras] = useState([]);
  const [isDemo, setIsDemo] = useState(true);
  const [selectedId, setSelectedId] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [originFilter, setOriginFilter] = useState('All');
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    Promise.all([fetchIncidents(), fetchCameras()]).then(([incRes, camRes]) => {
      setIncidents(incRes.incidents);
      setIsDemo(incRes.isDemo);
      setCameras(camRes.cameras);
      if (incRes.incidents.length > 0) {
        setSelectedId(incRes.incidents[0].id);
      }
    });
  }, []);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      if (statusFilter === 'Active' && inc.status === 'Resolved') return false;
      if (statusFilter === 'Resolved' && inc.status !== 'Resolved') return false;
      if (originFilter !== 'All' && inc.origin !== originFilter) return false;
      return true;
    });
  }, [incidents, statusFilter, originFilter]);

  const selectedIncident =
    incidents.find((i) => i.id === selectedId) || filteredIncidents[0] || null;

  const handleConfirm = async (id) => {
    const res = await confirmIncident(id);
    setIncidents((prev) => prev.map((inc) => (inc.id === id ? res.incident : inc)));
  };

  const handleResolve = async (id) => {
    const res = await resolveIncident(id);
    setIncidents((prev) => prev.map((inc) => (inc.id === id ? res.incident : inc)));
  };

  const handleReportSubmit = async (payload) => {
    const res = await reportIncident(payload);
    setIncidents((prev) => [res.incident, ...prev]);
    setSelectedId(res.incident.id);
    setReportOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-display font-semibold text-slate-100 tracking-tight">
              Incident Management
            </h1>
            <DataSourceTag
              type={isDemo ? 'demo' : 'live'}
              label={isDemo ? 'Sample Queue · Local Persistence' : 'FastAPI Incident Store'}
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Triage AI-flagged road anomalies, manual operator reports, and simulated training events
          </p>
        </div>

        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-sky-500 text-slate-950 rounded-md hover:bg-sky-400 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Report Incident</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-[#0F172A] border border-slate-800 rounded-md">
            {['All', 'Active', 'Resolved'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <select
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value)}
            aria-label="Filter by incident origin"
            className="h-9 px-3 text-xs bg-[#0F172A] border border-slate-800 rounded-md text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="All">All Origins</option>
            <option value="AI-Detected">AI-Detected</option>
            <option value="Manual Report">Manual Report</option>
            <option value="Simulated Demo">Simulated Demo</option>
          </select>
        </div>

        <span className="text-xs font-mono text-slate-400 tabular-nums">
          {filteredIncidents.length} incidents shown
        </span>
      </div>

      {filteredIncidents.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title="No incidents match current filters"
          description="Reset the status or origin filter, or submit a manual road incident report."
          actionLabel="Report Manual Incident"
          onAction={() => setReportOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-7">
            <IncidentList
              incidents={filteredIncidents}
              selectedId={selectedIncident?.id}
              onSelect={setSelectedId}
            />
          </div>
          <div className="xl:col-span-5">
            <IncidentDetailPanel
              incident={selectedIncident}
              onConfirm={handleConfirm}
              onResolve={handleResolve}
            />
          </div>
        </div>
      )}

      <ReportIncidentModal
        open={reportOpen}
        cameras={cameras}
        onSubmit={handleReportSubmit}
        onClose={() => setReportOpen(false)}
      />
    </div>
  );
}

import { CheckCircle2, ShieldAlert, Check } from 'lucide-react';
import StatusIndicator from '../common/StatusIndicator.jsx';
import { formatTimestamp } from '../../utils/formatters.js';

export default function IncidentDetailPanel({ incident, onConfirm, onResolve }) {
  if (!incident) {
    return (
      <div className="bg-[#0F172A] border border-slate-800 rounded-md p-6 text-xs text-slate-400">
        Select an incident row to inspect telemetry, verification state, and operator actions.
      </div>
    );
  }

  const isAiAccident =
    incident.origin === 'AI-Detected' && incident.category === 'Possible accident';

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div>
          <div className="text-xs font-mono text-sky-400">{incident.id}</div>
          <h3 className="text-base font-semibold text-slate-100 mt-0.5">{incident.category}</h3>
          <p className="text-xs text-slate-400 mt-0.5">{incident.roadName}</p>
        </div>
        <StatusIndicator value={incident.severity} />
      </div>

      {isAiAccident && !incident.confirmed && (
        <div className="flex items-start gap-2.5 p-3 rounded-md bg-amber-950/35 border border-amber-800/60 text-xs text-amber-200">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Computer vision flags abnormal stoppage as a <strong>possible</strong> incident only. A
            collision is not confirmed by CV until visually verified by a traffic operator.
          </p>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <dt className="text-slate-500">Origin Type</dt>
          <dd className="font-mono text-slate-200 mt-0.5">{incident.origin}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Current Status</dt>
          <dd className="mt-0.5">
            <StatusIndicator value={incident.status} />
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Time Detected</dt>
          <dd className="font-mono tabular-nums text-slate-300 mt-0.5">
            {formatTimestamp(incident.detectedAt)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Camera Reference</dt>
          <dd className="font-mono text-slate-300 mt-0.5">{incident.cameraId || 'Manual Entry'}</dd>
        </div>
      </dl>

      <div className="pt-3 border-t border-slate-800/80">
        <div className="text-[11px] font-medium text-slate-400 mb-1">Incident Summary</div>
        <p className="text-xs text-slate-300 leading-relaxed">{incident.description}</p>
      </div>

      <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2.5">
        {!incident.confirmed && incident.status !== 'Resolved' && (
          <button
            type="button"
            onClick={() => onConfirm(incident.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-sky-500 text-slate-950 text-xs font-semibold hover:bg-sky-400 transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Confirm Incident</span>
          </button>
        )}

        {incident.status !== 'Resolved' && (
          <button
            type="button"
            onClick={() => onResolve(incident.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-emerald-700/70 bg-emerald-950/40 text-emerald-300 text-xs font-medium hover:bg-emerald-900/50 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark Resolved</span>
          </button>
        )}
      </div>

      {incident.pendingBackendSync && (
        <div className="text-[11px] font-mono text-amber-400">
          State updated locally · Will sync when FastAPI SQLite backend is connected.
        </div>
      )}
    </div>
  );
}

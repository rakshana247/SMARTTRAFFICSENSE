import { Link } from 'react-router-dom';
import SectionHeader from '../common/SectionHeader.jsx';
import StatusIndicator from '../common/StatusIndicator.jsx';
import { formatTimestamp } from '../../utils/formatters.js';

export default function RecentIncidentsPanel({ incidents = [], isDemo = true }) {
  const recent = incidents.slice(0, 4);

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col">
      <SectionHeader
        title="Recent Incident Activity"
        subtitle="AI-flagged anomalies and operator-logged events"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample Queue' : 'Live SQLite'}
        rightSlot={
          <Link
            to="/incidents"
            className="text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap"
          >
            Manage Queue →
          </Link>
        }
      />

      <div className="divide-y divide-slate-800/80 mt-2">
        {recent.map((inc) => (
          <div key={inc.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span className="font-mono text-slate-400">{inc.id}</span>
                <span className="text-slate-600">·</span>
                <span className="font-medium text-slate-100">{inc.category}</span>
                <span className="text-slate-600">·</span>
                <span className="text-[11px] font-mono text-sky-400">{inc.origin}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1 truncate">
                {inc.roadName} · {formatTimestamp(inc.detectedAt)}
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <StatusIndicator value={inc.severity} />
              <StatusIndicator value={inc.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

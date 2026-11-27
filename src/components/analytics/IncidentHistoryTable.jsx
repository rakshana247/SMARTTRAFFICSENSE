import SectionHeader from '../common/SectionHeader.jsx';
import StatusIndicator from '../common/StatusIndicator.jsx';
import { formatTimestamp } from '../../utils/formatters.js';

export default function IncidentHistoryTable({ incidents = [], isDemo = true }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <SectionHeader
        title="Historical Incident Log"
        subtitle="Audit trail of AI-detected anomalies, manual reports, and resolutions"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample Incident History' : 'SQLite Incident Table'}
      />

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] font-medium text-slate-400">
              <th className="py-2.5 pr-3">ID</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">Road Name</th>
              <th className="py-2.5 px-3">Origin</th>
              <th className="py-2.5 px-3">Severity</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 pl-3 text-right">Detected</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-xs">
            {incidents.map((inc) => (
              <tr key={inc.id} className="hover:bg-slate-800/30">
                <td className="py-2.5 pr-3 font-mono text-sky-400 whitespace-nowrap">{inc.id}</td>
                <td className="py-2.5 px-3 font-medium text-slate-200">{inc.category}</td>
                <td className="py-2.5 px-3 text-slate-300">{inc.roadName}</td>
                <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">{inc.origin}</td>
                <td className="py-2.5 px-3">
                  <StatusIndicator value={inc.severity} />
                </td>
                <td className="py-2.5 px-3">
                  <StatusIndicator value={inc.status} />
                </td>
                <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-slate-400 whitespace-nowrap">
                  {formatTimestamp(inc.detectedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

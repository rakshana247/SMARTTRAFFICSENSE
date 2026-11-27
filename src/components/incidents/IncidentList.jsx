import StatusIndicator from '../common/StatusIndicator.jsx';
import { formatTimestamp } from '../../utils/formatters.js';

export default function IncidentList({ incidents = [], selectedId, onSelect }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-[#0B1220] text-[11px] font-medium text-slate-400">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Severity</th>
              <th className="py-3 px-4">Road Name</th>
              <th className="py-3 px-4">Origin</th>
              <th className="py-3 px-4">Detected</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-xs">
            {incidents.map((inc) => {
              const isSelected = inc.id === selectedId;
              return (
                <tr
                  key={inc.id}
                  onClick={() => onSelect(inc.id)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-sky-500/10' : 'hover:bg-slate-800/35'
                  }`}
                >
                  <td className="py-3 px-4 font-mono text-sky-400 whitespace-nowrap">{inc.id}</td>
                  <td className="py-3 px-4 font-medium text-slate-100 whitespace-nowrap">
                    {inc.category}
                  </td>
                  <td className="py-3 px-4">
                    <StatusIndicator value={inc.severity} />
                  </td>
                  <td className="py-3 px-4 text-slate-300 max-w-[220px] truncate">{inc.roadName}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                    {inc.origin}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                    {formatTimestamp(inc.detectedAt)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusIndicator value={inc.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

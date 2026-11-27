import SectionHeader from '../common/SectionHeader.jsx';
import StatusIndicator from '../common/StatusIndicator.jsx';
import { formatTimestamp } from '../../utils/formatters.js';

export default function RoadConditionsTable({ reports = [], isDemo = true }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <SectionHeader
        title="Road Surface & Waterlogging Reports"
        subtitle="Subway drainage and carriageway passability across Anna Salai"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample Demo Reports · Pending FastAPI' : 'FastAPI Field Reports'}
      />

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] font-medium text-slate-400">
              <th className="py-2.5 pr-3">ID</th>
              <th className="py-2.5 px-3">Corridor Segment</th>
              <th className="py-2.5 px-3">Surface Condition</th>
              <th className="py-2.5 px-3 text-right">Water Depth</th>
              <th className="py-2.5 px-3">Passability</th>
              <th className="py-2.5 pl-3 text-right">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-xs">
            {reports.map((rep) => (
              <tr key={rep.id} className="hover:bg-slate-800/30">
                <td className="py-3 pr-3 font-mono text-sky-400 whitespace-nowrap">{rep.id}</td>
                <td className="py-3 px-3 font-medium text-slate-200">{rep.roadName}</td>
                <td className="py-3 px-3 text-slate-300">{rep.condition}</td>
                <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-300">
                  {rep.waterDepthCm} cm
                </td>
                <td className="py-3 px-3">
                  <StatusIndicator value={rep.passability} />
                </td>
                <td className="py-3 pl-3 text-right font-mono tabular-nums text-slate-400 whitespace-nowrap">
                  {formatTimestamp(rep.updatedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

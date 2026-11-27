import SectionHeader from '../common/SectionHeader.jsx';
import StatusIndicator from '../common/StatusIndicator.jsx';
import { formatNumber } from '../../utils/formatters.js';

export default function RoadCongestionSummary({ roads = [], isDemo = true }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col">
      <SectionHeader
        title="Road Congestion Summary"
        subtitle="Segment density and estimated throughput"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample Corridor Segments' : 'Live Density'}
      />

      <div className="overflow-x-auto mt-3">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] font-medium text-slate-400">
              <th className="py-2 pr-3">Corridor Segment</th>
              <th className="py-2 px-3 text-right">Density</th>
              <th className="py-2 px-3 text-right">Est. Speed</th>
              <th className="py-2 px-3 text-right">Vol / hr</th>
              <th className="py-2 pl-3 text-right">State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 text-xs">
            {roads.map((row) => (
              <tr key={row.road} className="hover:bg-slate-800/30">
                <td className="py-2.5 pr-3 text-slate-200 font-medium">{row.road}</td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                  {row.density}%
                </td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                  {row.avgSpeed} km/h
                </td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                  {formatNumber(row.vehiclesPerHour)}
                </td>
                <td className="py-2.5 pl-3 text-right">
                  <div className="inline-flex justify-end">
                    <StatusIndicator value={row.status} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

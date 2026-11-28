
import SectionHeader from '../common/SectionHeader.jsx';
import StatusIndicator from '../common/StatusIndicator.jsx';
import { formatTimestamp } from '../../utils/formatters.js';

export default function RoadConditionsTable({ reports = [], isDemo = true }) {
  // Backend currently returns a weather advisory object,
  // while demo data may contain an array of road reports.
  const isArray = Array.isArray(reports);
  const roadReports = isArray ? reports : [];

  const advisory = !isArray && reports && typeof reports === 'object'
    ? reports
    : null;

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <SectionHeader
        title="Road Surface & Waterlogging Reports"
        subtitle="Road conditions and rainfall advisory across Anna Salai"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample Demo Reports' : 'FastAPI Weather Advisory'}
      />

      {advisory ? (
        <div className="rounded-md border border-slate-700 bg-slate-800/40 p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-200">
              Weather-based Road Advisory
            </span>
            <StatusIndicator
              value={advisory.waterlogging_confirmed ? 'Confirmed' : 'Unconfirmed'}
            />
          </div>

          <p className="text-sm text-slate-300">
            {advisory.advisory || 'No specific road advisory available.'}
          </p>

          {advisory.current && (
            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
              <div>
                <p className="text-slate-400">Temperature</p>
                <p className="mt-1 text-slate-200">
                  {advisory.current.temperature_2m ?? '—'} °C
                </p>
              </div>
              <div>
                <p className="text-slate-400">Rainfall</p>
                <p className="mt-1 text-slate-200">
                  {advisory.current.rain ?? advisory.current.precipitation ?? '—'} mm
                </p>
              </div>
              <div>
                <p className="text-slate-400">Humidity</p>
                <p className="mt-1 text-slate-200">
                  {advisory.current.relative_humidity_2m ?? '—'}%
                </p>
              </div>
            </div>
          )}

          <p className="text-xs text-slate-400">
            {advisory.note || 'Weather conditions provide context, not proof of waterlogging.'}
          </p>
        </div>
      ) : (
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
              {roadReports.map((rep) => (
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
              {roadReports.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No road condition reports available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

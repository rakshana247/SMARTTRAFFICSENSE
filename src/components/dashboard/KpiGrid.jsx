import { formatNumber } from '../../utils/formatters.js';
import DataSourceTag from '../common/DataSourceTag.jsx';
import StatusIndicator from '../common/StatusIndicator.jsx';

export default function KpiGrid({ metrics, isDemo }) {
  const items = [
    {
      label: 'Total Vehicles Detected',
      value: formatNumber(metrics?.totalVehiclesDetected),
      meta: 'Anna Salai Corridor · 24h',
      accent: 'text-sky-400',
    },
    {
      label: 'Active Cameras',
      value: `${metrics?.activeCameras ?? '—'} / ${metrics?.totalCameras ?? '—'}`,
      meta: 'Online feeds',
      accent: 'text-emerald-400',
    },
    {
      label: 'Congestion Alerts',
      value: formatNumber(metrics?.congestionAlerts),
      meta: 'Threshold > 65% density',
      accent: 'text-amber-400',
    },
    {
      label: 'Active Incidents',
      value: formatNumber(metrics?.activeIncidents),
      meta: 'Open / unconfirmed queue',
      accent: 'text-red-400',
    },
    {
      label: 'Avg Estimated Speed',
      value: metrics?.avgEstimatedSpeedKmh ? `${metrics.avgEstimatedSpeedKmh} km/h` : '—',
      meta: 'Corridor mean estimate',
      accent: 'text-cyan-400',
    },
    {
      label: 'Traffic Condition Summary',
      value: metrics?.overallCondition || '—',
      meta: 'Composite arterial state',
      isStatus: true,
    },
  ];

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-400">
          Corridor Operational Snapshot · Anna Salai, Chennai
        </span>
        <DataSourceTag
          type={isDemo ? 'demo' : 'live'}
          label={isDemo ? 'Sample Demo Metrics · Awaiting FastAPI' : 'FastAPI Live Telemetry'}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="bg-[#0F172A] border border-slate-800 rounded-md p-4 flex flex-col justify-between"
          >
            <div className="text-xs text-slate-400 font-medium">{item.label}</div>
            <div className="mt-2.5">
              {item.isStatus ? (
                <StatusIndicator
                  value={item.value.includes('Moderate') ? 'Moderate' : item.value}
                  className="text-sm font-semibold"
                />
              ) : (
                <div className={`text-xl font-semibold font-mono tabular-nums ${item.accent || 'text-slate-100'}`}>
                  {item.value}
                </div>
              )}
            </div>
            <div className="text-[11px] text-slate-500 mt-2 truncate">{item.meta}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

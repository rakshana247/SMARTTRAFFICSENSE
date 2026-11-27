import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import SectionHeader from '../common/SectionHeader.jsx';

export default function WeatherWarningsPanel({ weather }) {
  const current = weather?.current;
  const warnings = [];

  if (current) {
    if (current.rainMm >= 5 || current.precipitationMm >= 5) {
      warnings.push({
        level: 'High',
        title: 'Active Rainfall Impact on Corridor Braking Distance',
        detail: `Measured precipitation is ${current.precipitationMm} mm. Monitor subways along Anna Salai for drainage accumulation.`,
      });
    } else if (current.rainMm > 0 || current.precipitationMm > 0) {
      warnings.push({
        level: 'Moderate',
        title: 'Light Rain Advisory',
        detail: `Light precipitation (${current.precipitationMm} mm) detected in Chennai. Two-wheeler lane speeds may reduce by 10–15%.`,
      });
    }

    if (current.windSpeedKmh >= 30) {
      warnings.push({
        level: 'Moderate',
        title: 'Elevated Crosswinds',
        detail: `Wind speed at ${current.windSpeedKmh} km/h. Inspect overhead gantry signage stability on flyovers.`,
      });
    }
  }

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <SectionHeader
        title="Operational Weather Advisories"
        subtitle="Derived from live Open-Meteo observations"
        sourceType={weather?.isLive ? 'live' : 'pending'}
        sourceLabel={weather?.isLive ? 'Derived from Open-Meteo' : 'Pending Live Feed'}
      />

      {warnings.length > 0 ? (
        <div className="space-y-2.5">
          {warnings.map((w, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-md bg-amber-950/30 border border-amber-800/50 flex items-start gap-2.5 text-xs"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-amber-200">{w.title}</div>
                <p className="text-amber-300/80 mt-1 leading-relaxed">{w.detail}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 rounded-md bg-[#0B1220] border border-slate-800/80 flex items-start gap-2.5 text-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-medium text-slate-200">No Severe Meteorological Warnings</div>
            <p className="text-slate-400 mt-1">
              Current Open-Meteo readings do not exceed rainfall or wind advisory thresholds for
              Anna Salai operations.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

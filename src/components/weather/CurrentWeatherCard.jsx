import { Thermometer, CloudRain, Droplets, Wind, RefreshCw } from 'lucide-react';
import SectionHeader from '../common/SectionHeader.jsx';
import { formatTimestamp } from '../../utils/formatters.js';

export default function CurrentWeatherCard({ weather, loading, onRefresh }) {
  const isLive = Boolean(weather?.isLive);
  const current = weather?.current;

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <SectionHeader
        title="Current Chennai Weather"
        subtitle="Open-Meteo meteorological telemetry (13.0827° N, 80.2707° E)"
        sourceType={isLive ? 'live' : 'pending'}
        sourceLabel={isLive ? 'Live Open-Meteo API' : 'Weather Feed Unavailable'}
        rightSlot={
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-700 rounded-md hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        }
      />

      {current ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3.5 rounded-md bg-[#0B1220] border border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Thermometer className="w-3.5 h-3.5 text-sky-400" />
                <span>Temperature</span>
              </div>
              <div className="text-2xl font-mono font-semibold tabular-nums text-slate-100 mt-1.5">
                {current.temperatureC}°C
              </div>
            </div>

            <div className="p-3.5 rounded-md bg-[#0B1220] border border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <CloudRain className="w-3.5 h-3.5 text-cyan-400" />
                <span>Current Rainfall</span>
              </div>
              <div className="text-2xl font-mono font-semibold tabular-nums text-slate-100 mt-1.5">
                {current.rainMm} mm
              </div>
            </div>

            <div className="p-3.5 rounded-md bg-[#0B1220] border border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Droplets className="w-3.5 h-3.5 text-sky-400" />
                <span>Relative Humidity</span>
              </div>
              <div className="text-2xl font-mono font-semibold tabular-nums text-slate-100 mt-1.5">
                {current.humidityPct}%
              </div>
            </div>

            <div className="p-3.5 rounded-md bg-[#0B1220] border border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Wind className="w-3.5 h-3.5 text-slate-400" />
                <span>Wind Speed</span>
              </div>
              <div className="text-2xl font-mono font-semibold tabular-nums text-slate-100 mt-1.5">
                {current.windSpeedKmh} km/h
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            <span>
              Observed Condition: <strong className="text-slate-100">{current.conditionLabel}</strong>
            </span>
            <span className="font-mono text-[11px]">
              Updated {formatTimestamp(weather.fetchedAt)}
            </span>
          </div>
        </>
      ) : (
        <div className="py-6 text-xs text-slate-400">
          {weather?.error
            ? `Could not load Open-Meteo forecast (${weather.error}).`
            : 'Fetching live weather conditions from Open-Meteo...'}
        </div>
      )}
    </div>
  );
}

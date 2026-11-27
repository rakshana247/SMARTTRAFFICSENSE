import { Link } from 'react-router-dom';
import { CloudRain, Thermometer, Wind, Droplets } from 'lucide-react';
import SectionHeader from '../common/SectionHeader.jsx';

export default function WeatherSummaryCard({ weather }) {
  const isLive = Boolean(weather?.isLive);
  const current = weather?.current;

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col justify-between">
      <SectionHeader
        title="Chennai Weather & Visibility"
        subtitle="13.0827° N, 80.2707° E"
        sourceType={isLive ? 'live' : 'pending'}
        sourceLabel={isLive ? 'Open-Meteo Live' : 'Weather Unavailable'}
        rightSlot={
          <Link
            to="/weather"
            className="text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap"
          >
            Road Report →
          </Link>
        }
      />

      {current ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Thermometer className="w-3.5 h-3.5 text-sky-400" />
              <span>Temperature</span>
            </div>
            <div className="text-lg font-mono font-semibold text-slate-100 tabular-nums mt-1">
              {current.temperatureC}°C
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <CloudRain className="w-3.5 h-3.5 text-cyan-400" />
              <span>Precipitation</span>
            </div>
            <div className="text-lg font-mono font-semibold text-slate-100 tabular-nums mt-1">
              {current.precipitationMm} mm
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
              <span>Humidity</span>
            </div>
            <div className="text-lg font-mono font-semibold text-slate-100 tabular-nums mt-1">
              {current.humidityPct}%
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Wind className="w-3.5 h-3.5 text-slate-400" />
              <span>Wind</span>
            </div>
            <div className="text-lg font-mono font-semibold text-slate-100 tabular-nums mt-1">
              {current.windSpeedKmh} km/h
            </div>
          </div>
        </div>
      ) : (
        <div className="py-6 text-xs text-slate-400">
          {weather?.error
            ? `Unable to reach Open-Meteo API (${weather.error}).`
            : 'Loading live Open-Meteo conditions for Chennai...'}
        </div>
      )}

      {current && (
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
          <span className="text-slate-300">Condition: {current.conditionLabel}</span>
          <span className="text-[11px] font-mono text-slate-500">Open-Meteo Forecast</span>
        </div>
      )}
    </div>
  );
}

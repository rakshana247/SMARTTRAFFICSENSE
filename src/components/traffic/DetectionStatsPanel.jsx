import { useState } from 'react';
import SectionHeader from '../common/SectionHeader.jsx';
import { DEMO_DETECTION_SCHEMA_SAMPLE } from '../../utils/demoData.js';
import { formatNumber } from '../../utils/formatters.js';

export default function DetectionStatsPanel({ liveStats, backendConnected }) {
  const [previewSample, setPreviewSample] = useState(false);

  const hasLive = backendConnected && liveStats;
  const activeCounts = hasLive
    ? liveStats.counts
    : previewSample
    ? DEMO_DETECTION_SCHEMA_SAMPLE.counts
    : null;

  const fps = hasLive
    ? liveStats.fps
    : previewSample
    ? DEMO_DETECTION_SCHEMA_SAMPLE.fps
    : null;

  const congestion = hasLive
    ? liveStats.congestionLevel
    : previewSample
    ? DEMO_DETECTION_SCHEMA_SAMPLE.congestionLevel
    : 'Unavailable (Backend Offline)';

  const rows = [
    { label: 'Cars', value: activeCounts ? formatNumber(activeCounts.cars) : '—' },
    { label: 'Motorcycles', value: activeCounts ? formatNumber(activeCounts.motorcycles) : '—' },
    { label: 'Buses', value: activeCounts ? formatNumber(activeCounts.buses) : '—' },
    { label: 'Trucks', value: activeCounts ? formatNumber(activeCounts.trucks) : '—' },
  ];

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <SectionHeader
        title="Vehicle Detection Statistics"
        subtitle="Class counts and throughput telemetry"
        sourceType={hasLive ? 'live' : previewSample ? 'demo' : 'pending'}
        sourceLabel={
          hasLive
            ? 'Live YOLO11n Telemetry'
            : previewSample
            ? 'Sample Schema Values (Not Live)'
            : 'Awaiting Backend Stream'
        }
        rightSlot={
          !hasLive && (
            <button
              type="button"
              onClick={() => setPreviewSample((v) => !v)}
              className="px-2.5 py-1 text-[11px] font-medium border border-slate-700 rounded text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              {previewSample ? 'Hide Sample Schema' : 'Preview Sample Schema'}
            </button>
          )
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className="p-3 rounded-md bg-[#0B1220] border border-slate-800/80"
          >
            <div className="text-[11px] text-slate-400">{row.label}</div>
            <div className="text-lg font-mono font-semibold tabular-nums text-slate-100 mt-1">
              {row.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80 text-xs">
        <div className="flex items-center justify-between px-3 py-2 bg-[#0B1220] border border-slate-800/80 rounded">
          <span className="text-slate-400">Congestion Level</span>
          <span className="font-medium text-amber-300">{congestion}</span>
        </div>
        <div className="flex items-center justify-between px-3 py-2 bg-[#0B1220] border border-slate-800/80 rounded">
          <span className="text-slate-400">Processing FPS</span>
          <span className="font-mono tabular-nums text-sky-400">
            {fps !== null ? `${fps} fps` : '—'}
          </span>
        </div>
      </div>
    </div>
  );
}

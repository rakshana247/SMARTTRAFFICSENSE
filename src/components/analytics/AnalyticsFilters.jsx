import { Download } from 'lucide-react';

export default function AnalyticsFilters({ range, onChangeRange, corridor, onChangeCorridor, onExportCsv }) {
  const ranges = [
    { id: '24h', label: 'Last 24 Hours' },
    { id: '7d', label: 'Last 7 Days' },
    { id: '30d', label: 'Last 30 Days' },
  ];

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center p-1 bg-[#070D19] border border-slate-800 rounded-md">
          {ranges.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onChangeRange(r.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                range === r.id
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <select
          value={corridor}
          onChange={(e) => onChangeCorridor(e.target.value)}
          aria-label="Filter by road corridor"
          className="h-9 px-3 text-xs bg-[#070D19] border border-slate-800 rounded-md text-slate-200 focus:outline-none focus:border-sky-500"
        >
          <option value="all">All Anna Salai Segments</option>
          <option value="gemini">Anna Salai – Gemini Circle</option>
          <option value="saidapet">Anna Salai – Saidapet Bridge</option>
          <option value="spencer">Anna Salai – Spencer Plaza</option>
          <option value="guindy">Guindy – Kathipara Approach</option>
        </select>
      </div>

      <button
        type="button"
        onClick={onExportCsv}
        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-slate-700 bg-[#0B1220] text-slate-200 rounded-md hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5 text-sky-400" />
        <span>Export CSV</span>
      </button>
    </div>
  );
}

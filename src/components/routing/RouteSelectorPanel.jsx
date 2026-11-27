import { ArrowUpDown, Navigation } from 'lucide-react';
import SectionHeader from '../common/SectionHeader.jsx';

export default function RouteSelectorPanel({
  junctions = [],
  originId,
  destinationId,
  onChangeOrigin,
  onChangeDestination,
  onSwap,
  onCalculate,
  loading,
  validationError,
}) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <SectionHeader
        title="Corridor Route Selection"
        subtitle="Anna Salai & adjacent Chennai junctions"
      />

      <div className="space-y-3 text-xs">
        <div>
          <label htmlFor="route-origin" className="block text-slate-300 font-medium mb-1">
            Origin Junction
          </label>
          <select
            id="route-origin"
            value={originId}
            onChange={(e) => onChangeOrigin(e.target.value)}
            className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
          >
            {junctions.map((j) => (
              <option key={j.id} value={j.id}>
                {j.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSwap}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Swap Origin & Destination</span>
          </button>
        </div>

        <div>
          <label htmlFor="route-destination" className="block text-slate-300 font-medium mb-1">
            Destination Junction
          </label>
          <select
            id="route-destination"
            value={destinationId}
            onChange={(e) => onChangeDestination(e.target.value)}
            className="w-full h-9 px-3 bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
          >
            {junctions.map((j) => (
              <option key={j.id} value={j.id}>
                {j.name}
              </option>
            ))}
          </select>
        </div>

        {validationError && (
          <p className="text-[11px] text-red-400">{validationError}</p>
        )}

        <button
          type="button"
          onClick={onCalculate}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-sky-500 text-slate-950 font-semibold hover:bg-sky-400 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>{loading ? 'Querying Routing Service...' : 'Compute Optimal & Alternative Routes'}</span>
        </button>
      </div>
    </div>
  );
}

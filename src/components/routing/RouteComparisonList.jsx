import SectionHeader from '../common/SectionHeader.jsx';

export default function RouteComparisonList({
  routes = [],
  selectedRouteId,
  onSelectRoute,
  isDemo,
}) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <SectionHeader
        title="Route Comparison"
        subtitle="Recommended bypass vs primary arterial options"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Geometric Demo · Awaiting OSMnx' : 'OSMnx + NetworkX'}
      />

      {isDemo && (
        <p className="text-[11px] text-amber-300/90 bg-amber-950/30 border border-amber-800/50 rounded px-3 py-2 leading-relaxed">
          FastAPI routing engine (OSMnx + NetworkX) is offline. Showing approximate corridor
          geometry only; live travel durations and congestion weights are not fabricated.
        </p>
      )}

      <div className="space-y-2.5">
        {routes.map((route) => {
          const isSelected = route.id === selectedRouteId;
          return (
            <button
              key={route.id}
              type="button"
              onClick={() => onSelectRoute(route.id)}
              className={`w-full text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-sky-500/10 border-sky-500/60'
                  : 'bg-[#0B1220] border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-100">{route.label}</span>
                <span
                  className={`text-[11px] font-mono ${
                    route.isRecommended ? 'text-sky-400' : 'text-slate-400'
                  }`}
                >
                  {route.type}
                </span>
              </div>

              <div className="text-[11px] text-slate-400 mt-1">Via {route.via}</div>

              <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-slate-800/80 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Distance</span>
                  <span className="font-mono tabular-nums text-slate-200 font-medium">
                    {route.distanceKm} km
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Est. Duration</span>
                  <span className="font-mono tabular-nums text-slate-300">
                    {route.estimatedDurationMin !== null && route.estimatedDurationMin !== undefined
                      ? `${route.estimatedDurationMin} min`
                      : 'Pending Backend'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Congestion</span>
                  <span className="text-amber-300 font-medium">{route.congestionStatus}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

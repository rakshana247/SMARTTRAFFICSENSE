import SectionHeader from '../common/SectionHeader.jsx';
import StatusIndicator from '../common/StatusIndicator.jsx';

export default function CameraSelector({ cameras = [], selectedId, onSelect }) {
  const selected = cameras.find((c) => c.id === selectedId) || cameras[0];

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 space-y-4">
      <SectionHeader
        title="Camera Selection"
        subtitle="Select an Anna Salai monitoring node"
      />

      <div>
        <label htmlFor="camera-select" className="block text-xs font-medium text-slate-300 mb-1.5">
          Active Camera Node
        </label>
        <select
          id="camera-select"
          value={selected?.id || ''}
          onChange={(e) => onSelect(e.target.value)}
          className="w-full h-9 px-3 text-xs bg-[#070D19] border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-sky-500"
        >
          {cameras.map((cam) => (
            <option key={cam.id} value={cam.id}>
              {cam.id} — {cam.name}
            </option>
          ))}
        </select>
      </div>

      {selected && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-3 border-t border-slate-800/80 text-xs">
          <div>
            <dt className="text-slate-500">Camera ID</dt>
            <dd className="font-mono text-slate-200 mt-0.5">{selected.id}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Node Status</dt>
            <dd className="mt-0.5">
              <StatusIndicator value={selected.status} />
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-slate-500">Road & Location</dt>
            <dd className="text-slate-200 mt-0.5">
              {selected.roadName} · {selected.location}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Coordinates</dt>
            <dd className="font-mono tabular-nums text-slate-300 mt-0.5">
              {Number(selected.lat).toFixed(4)}, {Number(selected.lng).toFixed(4)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Orientation</dt>
            <dd className="text-slate-300 mt-0.5">{selected.direction || 'Corridor View'}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}

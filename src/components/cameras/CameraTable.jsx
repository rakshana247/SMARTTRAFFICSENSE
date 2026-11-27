import { Pencil, Trash2 } from 'lucide-react';
import StatusIndicator from '../common/StatusIndicator.jsx';

export default function CameraTable({ cameras = [], onEdit, onDelete }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-[#0B1220] text-[11px] font-medium text-slate-400">
              <th className="py-3 px-4">Camera ID</th>
              <th className="py-3 px-4">Camera Name</th>
              <th className="py-3 px-4">Road Name</th>
              <th className="py-3 px-4">Location</th>
              <th className="py-3 px-4">Coordinates</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-xs">
            {cameras.map((cam) => (
              <tr key={cam.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="py-3 px-4 font-mono text-sky-400 whitespace-nowrap">
                  {cam.id}
                </td>
                <td className="py-3 px-4 font-medium text-slate-100">
                  <div>{cam.name}</div>
                  {cam.pendingBackendSync && (
                    <span className="text-[10px] font-mono text-amber-400">
                      Local change · Pending FastAPI sync
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-slate-300">{cam.roadName}</td>
                <td className="py-3 px-4 text-slate-400">{cam.location}</td>
                <td className="py-3 px-4 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                  {Number(cam.lat).toFixed(4)}, {Number(cam.lng).toFixed(4)}
                </td>
                <td className="py-3 px-4">
                  <StatusIndicator value={cam.status} />
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(cam)}
                      className="p-1.5 rounded text-slate-400 hover:text-sky-400 hover:bg-slate-800 transition-colors cursor-pointer"
                      aria-label={`Edit ${cam.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(cam)}
                      className="p-1.5 rounded text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer"
                      aria-label={`Delete ${cam.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import SectionHeader from '../common/SectionHeader.jsx';
import StatusIndicator from '../common/StatusIndicator.jsx';

export default function CameraStatusSummary({ cameras = [], isDemo = true }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col">
      <SectionHeader
        title="Camera Status Summary"
        subtitle="Anna Salai corridor video nodes"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample Inventory' : 'FastAPI Nodes'}
        rightSlot={
          <Link
            to="/cameras"
            className="text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap"
          >
            All Cameras →
          </Link>
        }
      />

      <div className="divide-y divide-slate-800/80 mt-2">
        {cameras.map((cam) => (
          <div key={cam.id} className="py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-200 truncate">{cam.name}</div>
              <div className="text-[11px] font-mono text-slate-500 mt-0.5 truncate">
                {cam.id} · {cam.location}
              </div>
            </div>
            <StatusIndicator value={cam.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

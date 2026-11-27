import { Link } from 'react-router-dom';
import { Video, AlertTriangle, Route, BarChart3, ArrowUpRight } from 'lucide-react';
import SectionHeader from '../common/SectionHeader.jsx';

const ACTIONS = [
  {
    to: '/monitoring',
    title: 'Live Video & YOLO11n Feed',
    description: 'Upload corridor video or inspect MJPEG inference stream',
    icon: Video,
  },
  {
    to: '/incidents',
    title: 'Incident Triage Queue',
    description: 'Confirm AI-flagged anomalies or log manual road reports',
    icon: AlertTriangle,
  },
  {
    to: '/routing',
    title: 'Corridor Route Optimisation',
    description: 'Inspect Anna Salai detours on OpenStreetMap',
    icon: Route,
  },
  {
    to: '/analytics',
    title: 'Traffic Analytics & Export',
    description: 'Review hourly patterns and export SQLite summaries',
    icon: BarChart3,
  },
];

export default function QuickOperationsPanel() {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5">
      <SectionHeader
        title="Quick Operations Navigation"
        subtitle="Direct access to active traffic management workflows"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
        {ACTIONS.map(({ to, title, description, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group p-3.5 rounded-md border border-slate-800 bg-[#0B1220] hover:border-sky-500/50 hover:bg-slate-900/80 transition-colors flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-2">
              <Icon className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 transition-colors" />
            </div>
            <div className="mt-3">
              <div className="text-xs font-semibold text-slate-100">{title}</div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

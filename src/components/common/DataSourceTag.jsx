import { Database, Radio, Clock } from 'lucide-react';

export default function DataSourceTag({ type = 'demo', label }) {
  if (type === 'live') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400">
        <Radio className="w-3.5 h-3.5 shrink-0" />
        <span>{label || 'Live API Feed'}</span>
      </span>
    );
  }

  if (type === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-400">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{label || 'Awaiting FastAPI Endpoint'}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-400">
      <Database className="w-3.5 h-3.5 shrink-0" />
      <span>{label || 'Sample Demo Data'}</span>
    </span>
  );
}

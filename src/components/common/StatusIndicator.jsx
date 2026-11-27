import { AlertTriangle, CheckCircle2, AlertCircle, Wrench, WifiOff } from 'lucide-react';

const STATUS_MAP = {
  Online: { color: 'text-emerald-400', Icon: CheckCircle2 },
  Normal: { color: 'text-emerald-400', Icon: CheckCircle2 },
  Passable: { color: 'text-emerald-400', Icon: CheckCircle2 },
  Resolved: { color: 'text-emerald-400', Icon: CheckCircle2 },
  Confirmed: { color: 'text-sky-400', Icon: CheckCircle2 },
  Moderate: { color: 'text-amber-400', Icon: AlertTriangle },
  Caution: { color: 'text-amber-400', Icon: AlertTriangle },
  Maintenance: { color: 'text-amber-400', Icon: Wrench },
  Investigating: { color: 'text-amber-400', Icon: AlertTriangle },
  'Awaiting Confirmation': { color: 'text-amber-400', Icon: AlertTriangle },
  Medium: { color: 'text-amber-400', Icon: AlertTriangle },
  High: { color: 'text-orange-400', Icon: AlertCircle },
  Critical: { color: 'text-red-400', Icon: AlertCircle },
  Severe: { color: 'text-red-400', Icon: AlertCircle },
  Restricted: { color: 'text-red-400', Icon: AlertCircle },
  Offline: { color: 'text-red-400', Icon: WifiOff },
  Low: { color: 'text-slate-300', Icon: CheckCircle2 },
};

export default function StatusIndicator({ value, className = '' }) {
  const config = STATUS_MAP[value] || { color: 'text-slate-300', Icon: AlertCircle };
  const { color, Icon } = config;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${color} ${className}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{value}</span>
    </span>
  );
}

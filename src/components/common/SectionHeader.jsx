import DataSourceTag from './DataSourceTag.jsx';

export default function SectionHeader({ title, subtitle, sourceType, sourceLabel, rightSlot }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-800/80">
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-sm font-semibold text-slate-100 tracking-tight">{title}</h2>
          {sourceType && <DataSourceTag type={sourceType} label={sourceLabel} />}
        </div>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {rightSlot && <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>}
    </div>
  );
}

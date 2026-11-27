import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import SectionHeader from '../common/SectionHeader.jsx';
import { formatNumber } from '../../utils/formatters.js';

export default function VehicleDistributionChart({ data = [], isDemo = true }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col">
      <SectionHeader
        title="Vehicle Category Distribution"
        subtitle="Classified vehicle mix across monitored intersections"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample Demo Mix' : 'YOLO11n Totals'}
      />

      <div className="h-44 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
            <XAxis
              type="number"
              stroke="#64748B"
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={{ stroke: '#1E293B' }}
              tickLine={false}
            />
            <YAxis
              dataKey="category"
              type="category"
              stroke="#64748B"
              tick={{ fill: '#CBD5E1', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={84}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0B1220',
                borderColor: '#334155',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#F8FAFC',
              }}
              formatter={(value) => [formatNumber(value), 'Detected']}
            />
            <Bar dataKey="count" radius={[0, 3, 3, 0]} barSize={18}>
              {data.map((entry) => (
                <Cell key={entry.category} fill={entry.color || '#38BDF8'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {data.map((item) => (
          <div key={item.category}>
            <div className="text-[11px] text-slate-400">{item.category}</div>
            <div className="text-sm font-mono font-semibold text-slate-100 tabular-nums mt-0.5">
              {formatNumber(item.count)}
              <span className="text-[11px] font-normal text-slate-500 ml-1">({item.share}%)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

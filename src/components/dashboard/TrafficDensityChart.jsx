import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import SectionHeader from '../common/SectionHeader.jsx';

export default function TrafficDensityChart({ data = [], isDemo = true }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col">
      <SectionHeader
        title="Traffic Density Index (24h)"
        subtitle="Estimated corridor occupancy percentage and average speed along Anna Salai"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample Demo Series' : 'Live SQLite Metrics'}
      />

      <div className="h-64 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="densityFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
            <XAxis
              dataKey="time"
              stroke="#64748B"
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={{ stroke: '#1E293B' }}
              tickLine={false}
            />
            <YAxis
              stroke="#64748B"
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              unit="%"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0B1220',
                borderColor: '#334155',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#F8FAFC',
              }}
              formatter={(value, name) => {
                if (name === 'densityIndex') return [`${value}%`, 'Density Index'];
                return [value, name];
              }}
            />
            <Area
              type="monotone"
              dataKey="densityIndex"
              stroke="#38BDF8"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#densityFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

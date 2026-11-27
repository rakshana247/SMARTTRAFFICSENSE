import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import SectionHeader from '../common/SectionHeader.jsx';

export default function DensityTrendChart({ data = [], isDemo = true }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col">
      <SectionHeader
        title="Traffic Density Trends"
        subtitle="Multi-day average corridor occupancy percentage"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample SQLite Trend' : 'FastAPI Trend'}
      />

      <div className="h-64 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
            <XAxis
              dataKey="date"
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
              domain={[0, 100]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0B1220',
                borderColor: '#334155',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#F8FAFC',
              }}
              formatter={(value) => [`${value}%`, 'Mean Density']}
            />
            <Line
              type="monotone"
              dataKey="avgDensity"
              stroke="#38BDF8"
              strokeWidth={2}
              dot={{ r: 3, fill: '#38BDF8' }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

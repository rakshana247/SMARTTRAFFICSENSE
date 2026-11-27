import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import SectionHeader from '../common/SectionHeader.jsx';
import { formatNumber } from '../../utils/formatters.js';

export default function DetectionHistoryChart({ data = [], isDemo = true }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col">
      <SectionHeader
        title="Vehicle Detection History"
        subtitle="Daily classified detections stacked by vehicle category"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample SQLite Dataset' : 'FastAPI SQLite History'}
      />

      <div className="h-64 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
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
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0B1220',
                borderColor: '#334155',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#F8FAFC',
              }}
              formatter={(value, name) => [formatNumber(value), name]}
            />
            <Legend wrapperStyle={{ fontSize: '11px', color: '#CBD5E1' }} />
            <Bar dataKey="motorcycles" name="Motorcycles" stackId="a" fill="#06B6D4" />
            <Bar dataKey="cars" name="Cars" stackId="a" fill="#38BDF8" />
            <Bar dataKey="buses" name="Buses" stackId="a" fill="#F59E0B" />
            <Bar dataKey="trucks" name="Trucks" stackId="a" fill="#64748B" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

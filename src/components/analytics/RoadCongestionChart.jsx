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

export default function RoadCongestionChart({ data = [], isDemo = true }) {
  const getBarColor = (density) => {
    if (density >= 80) return '#EF4444';
    if (density >= 65) return '#F59E0B';
    return '#10B981';
  };

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col">
      <SectionHeader
        title="Congestion by Road Segment"
        subtitle="Occupancy percentage across Anna Salai intersections"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample Corridor Index' : 'Live Corridor Index'}
      />

      <div className="h-64 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
            <XAxis
              type="number"
              domain={[0, 100]}
              unit="%"
              stroke="#64748B"
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              axisLine={{ stroke: '#1E293B' }}
              tickLine={false}
            />
            <YAxis
              dataKey="road"
              type="category"
              width={165}
              stroke="#64748B"
              tick={{ fill: '#CBD5E1', fontSize: 11 }}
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
              formatter={(value) => [`${value}%`, 'Density']}
            />
            <Bar dataKey="density" barSize={18} radius={[0, 3, 3, 0]}>
              {data.map((entry) => (
                <Cell key={entry.road} fill={getBarColor(entry.density)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

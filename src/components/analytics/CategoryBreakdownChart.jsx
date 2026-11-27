import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import SectionHeader from '../common/SectionHeader.jsx';
import { formatNumber } from '../../utils/formatters.js';

export default function CategoryBreakdownChart({ data = [], isDemo = true }) {
  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-md p-5 flex flex-col">
      <SectionHeader
        title="Vehicle Category Share"
        subtitle="Proportional distribution across corridor"
        sourceType={isDemo ? 'demo' : 'live'}
        sourceLabel={isDemo ? 'Sample Distribution' : 'Live Distribution'}
      />

      <div className="h-56 w-full mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={80}
              paddingAngle={2}
              stroke="#0F172A"
              strokeWidth={2}
            >
              {data.map((entry) => (
                <Cell key={entry.category} fill={entry.color} />
              ))}
            </Pie>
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
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-800/80 text-xs">
        {data.map((item) => (
          <div key={item.category} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-slate-300">
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: item.color }}
              />
              {item.category}
            </span>
            <span className="font-mono tabular-nums text-slate-200">{item.share}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

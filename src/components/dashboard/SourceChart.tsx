import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CHART_COLORS } from '../../utils/constants';

export default function SourceChart({ data }: { data: Array<{ name: string; value: number }> }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  const sorted = [...data].sort((a, b) => b.value - a.value);

  return (
    <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4">
      <div className="relative w-44 h-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={sorted}
              dataKey="value"
              innerRadius={52}
              outerRadius={76}
              paddingAngle={3}
              stroke="none"
            >
              {sorted.map((d, i) => (
                <Cell key={d.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #EAEEF6',
                fontSize: 12,
                boxShadow: '0 8px 24px rgba(30,27,75,0.08)',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="text-center">
            <p className="text-2xl font-extrabold text-[#1E1B4B] leading-none tabular-nums">{total}</p>
            <p className="text-[11px] font-semibold text-slate-400 mt-1">Leads</p>
          </div>
        </div>
      </div>

      <ul className="w-full flex-1 space-y-2 text-xs">
        {sorted.slice(0, 6).map((d, i) => {
          const pct = total > 0 ? ((d.value / total) * 100).toFixed(1) : '0.0';
          return (
            <li key={d.name} className="flex items-center gap-2 text-slate-600 min-w-0">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
              />
              <span className="truncate font-medium text-slate-700">{d.name}</span>
              <span className="ml-auto font-bold text-[#1E1B4B] tabular-nums">{d.value}</span>
              <span className="text-[11px] font-medium text-slate-400 tabular-nums w-11 text-right">
                {pct}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

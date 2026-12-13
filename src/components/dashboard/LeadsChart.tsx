import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function LeadsChart({ leads, days = 30 }: { leads: any[]; days?: number }) {
  const data = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    const key = d.toDateString();
    const dayLeads = leads.filter((l) => new Date(l.createdAt).toDateString() === key);
    const converted = dayLeads.filter((l) => l.status === 'Won').length;
    return {
      name: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      total: dayLeads.length,
      converted,
      rate: dayLeads.length > 0 ? Math.round((converted / dayLeads.length) * 100) : 0,
    };
  });

  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart
        key={`leads-composed-${days}-${leads.length}`}
        data={data}
        margin={{ left: -20, right: 10, top: 12, bottom: 0 }}
      >
        <defs>
          <linearGradient id="leadsBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.92} />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.35} />
          </linearGradient>
          <linearGradient id="leadsConvertedGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#EEF1F7" strokeDasharray="3 3" />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: '#94A3B8', fontWeight: 500 }}
          tickLine={false}
          axisLine={false}
          interval={Math.max(1, Math.floor(days / 6))}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 11, fill: '#94A3B8', fontWeight: 500 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          cursor={{ fill: 'rgba(79, 70, 229, 0.06)' }}
          content={({ active, payload, label }) => {
            if (!active || !payload?.length) return null;
            const row = payload[0].payload;
            return (
              <div className="bg-[#1E1B4B] text-white rounded-[5px] px-3.5 py-2.5 shadow-xl border border-violet-500/30 text-xs min-w-[155px]">
                <p className="font-bold text-violet-200 border-b border-white/10 pb-1 mb-1.5">{label}</p>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-[#6366F1]" />
                      Total Leads
                    </span>
                    <span className="font-extrabold text-white tabular-nums">{row.total}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                      Converted
                    </span>
                    <span className="font-extrabold text-emerald-400 tabular-nums">{row.converted}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 pt-1 border-t border-white/10 text-[10.5px]">
                    <span className="text-slate-400">Win Rate</span>
                    <span className="font-bold text-violet-300 tabular-nums">{row.rate}%</span>
                  </div>
                </div>
              </div>
            );
          }}
        />
        <Bar
          dataKey="total"
          name="Total Leads"
          fill="url(#leadsBarGrad)"
          radius={[5, 5, 0, 0]}
          maxBarSize={14}
          isAnimationActive={true}
          animationDuration={1000}
          animationEasing="ease-out"
        />
        <Area
          type="monotone"
          dataKey="converted"
          name="Converted"
          stroke="#10B981"
          strokeWidth={2.5}
          fill="url(#leadsConvertedGlow)"
          dot={{ r: 3, fill: '#fff', stroke: '#10B981', strokeWidth: 2 }}
          activeDot={{ r: 5, fill: '#10B981', stroke: '#fff', strokeWidth: 2 }}
          isAnimationActive={true}
          animationBegin={180}
          animationDuration={1300}
          animationEasing="ease-out"
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

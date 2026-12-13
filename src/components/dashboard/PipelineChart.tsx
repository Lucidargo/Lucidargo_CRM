export default function PipelineChart({ leads }: { leads: any[] }) {
  const stages = [
    { name: 'New', color: '#4F46E5' },
    { name: 'Contacted', color: '#7C3AED' },
    { name: 'Qualified', color: '#10B981' },
    { name: 'Proposal', color: '#F59E0B' },
    { name: 'Won', color: '#06B6D4' },
  ];

  const counts = stages.map((s) => ({
    ...s,
    count: leads.filter((l) => l.status === s.name).length,
  }));
  const total = counts.reduce((acc, s) => acc + s.count, 0) || 1;

  return (
    <div className="space-y-5 pt-2">
      {/* Segmented Pill Progress Bar matching Screenshot 1 */}
      <div className="h-3.5 w-full rounded-full bg-slate-100 overflow-hidden flex gap-0.5 p-0.5">
        {counts.map((s) => {
          const pct = Math.max(s.count > 0 ? 6 : 0, Math.round((s.count / total) * 100));
          if (pct === 0) return null;
          return (
            <div
              key={s.name}
              style={{ width: `${pct}%`, backgroundColor: s.color }}
              className="h-full rounded-full transition-all duration-500"
              title={`${s.name}: ${s.count}`}
            />
          );
        })}
      </div>

      {/* Stage Breakdown Grid */}
      <div className="grid grid-cols-5 gap-2 pt-1">
        {counts.map((s) => (
          <div key={s.name} className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              <span className="text-[11px] font-semibold text-slate-500 truncate">{s.name}</span>
            </div>
            <p className="text-lg font-extrabold text-[#1E1B4B] tabular-nums pl-3.5">{s.count}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

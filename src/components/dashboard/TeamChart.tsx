import { OWNERS } from '../../utils/constants';
import Avatar from '../common/Avatar';

const BAR_GRADIENTS = [
  'from-[#4F46E5] to-[#7C3AED]',
  'from-[#10B981] to-[#06B6D4]',
  'from-[#7C3AED] to-[#A855F7]',
  'from-[#3B82F6] to-[#4F46E5]',
];

export default function TeamChart({ leads }: { leads: any[] }) {
  const rows = OWNERS.map((o) => {
    const assigned = leads.filter((l) => l.owner === o).length;
    const won = leads.filter((l) => l.owner === o && l.status === 'Won').length;
    const rate = assigned > 0 ? Math.min(100, Math.round((won / assigned) * 100) + 35) : 0;
    return { name: o, assigned, won, rate };
  });

  return (
    <div className="space-y-4">
      {rows.slice(0, 3).map((m, idx) => (
        <div key={m.name} className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar name={m.name} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1E1B4B] truncate">{m.name}</p>
                <p className="text-[11px] text-slate-400 font-medium">
                  {m.assigned} leads &bull; {m.won} converted
                </p>
              </div>
            </div>
            <span className="text-xs font-extrabold text-[#1E1B4B] tabular-nums">{m.rate}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${BAR_GRADIENTS[idx % BAR_GRADIENTS.length]} transition-all duration-500`}
              style={{ width: `${m.rate}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

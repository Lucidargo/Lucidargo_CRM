import { Building2, CalendarClock } from 'lucide-react';
import { ScoreBadge } from '../common/StatusBadge';
import Avatar from '../common/Avatar';
import { formatCompactINR, formatDate } from '../../utils/helpers';

export default function LeadCard({ lead, onOpen }) {
  return (
    <div
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', lead.id)}
      onClick={() => onOpen(lead)}
      className="card p-3 cursor-grab active:cursor-grabbing hover:border-brand/40 transition"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-navy leading-snug">{lead.name}</p>
        <ScoreBadge score={lead.score} />
      </div>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 truncate"><Building2 className="h-3 w-3 shrink-0" />{lead.company}</p>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="font-semibold text-navy tabular-nums">{formatCompactINR(lead.value)}</span>
        <span className="flex items-center gap-1 text-slate-500"><CalendarClock className="h-3 w-3" />{formatDate(lead.followUp).slice(0, 6)}</span>
        <Avatar name={lead.owner} size="sm" />
      </div>
    </div>
  );
}

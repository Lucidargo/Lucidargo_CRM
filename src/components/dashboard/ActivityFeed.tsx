import { UserPlus } from 'lucide-react';
import { timeAgo } from '../../utils/helpers';
import { StatusBadge } from '../common/StatusBadge';

export default function ActivityFeed({ leads }: { leads: any[] }) {
  return (
    <ul className="divide-y divide-[#F1F4FA]">
      {leads.slice(0, 6).map((l) => (
        <li key={l.id} className="flex items-center gap-3 py-3">
          <span className="h-8 w-8 rounded-xl bg-[#F5F3FF] text-[#6D28D9] grid place-items-center shrink-0">
            <UserPlus className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm text-[#1E1B4B] truncate">
              <span className="font-bold">{l.name}</span> came in from {l.source}
            </p>
            <p className="text-[11px] text-slate-400 font-medium">
              {timeAgo(l.createdAt)} &middot; {l.company}
            </p>
          </div>
          <StatusBadge status={l.status} />
        </li>
      ))}
    </ul>
  );
}

import { useMemo } from 'react';
import { CalendarCheck, Check, Phone } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import useLeads from '../../hooks/useLeads';
import { formatDate, isSameDay } from '../../utils/helpers';

export default function FollowUps() {
  const { leads, updateLead } = useLeads();
  const groups = useMemo(() => {
    const open = leads.filter((l: any) => !l.followUpDone && !['Won', 'Lost'].includes(l.status)).sort((a: any, b: any) => new Date(a.followUp).getTime() - new Date(b.followUp).getTime());
    const today = new Date(); const startToday = new Date(today).setHours(0, 0, 0, 0);
    return [
      { title: 'Overdue', tone: 'text-rose-600', items: open.filter((l: any) => new Date(l.followUp).getTime() < startToday) },
      { title: 'Today', tone: 'text-brand', items: open.filter((l: any) => isSameDay(l.followUp, today)) },
      { title: 'Upcoming', tone: 'text-slate-600', items: open.filter((l: any) => new Date(l.followUp).getTime() > new Date(today).setHours(23, 59, 59, 999)) },
    ];
  }, [leads]);

  if (groups.every((g) => !g.items.length)) return <><PageHeader title="Follow-ups" /><div className="card"><EmptyState icon={CalendarCheck} title="You are all caught up" text="Scheduled follow-ups will appear here." /></div></>;

  return (
    <>
      <PageHeader title="Follow-ups" subtitle="Who to call next, in order." />
      <div className="space-y-6">
        {groups.filter((g) => g.items.length).map((g) => (
          <section key={g.title}>
            <h2 className={`text-sm font-semibold mb-2 ${g.tone}`}>{g.title} <span className="text-slate-400 font-normal">({g.items.length})</span></h2>
            <ul className="card divide-y divide-line">
              {g.items.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center gap-3 p-4">
                  <div className="min-w-0 flex-1"><p className="font-medium text-navy truncate">{l.name}</p><p className="text-xs text-slate-500 truncate">{l.company} · due {formatDate(l.followUp)}</p></div>
                  <StatusBadge status={l.status} />
                  <a href={`tel:${l.phone}`} className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border border-[#EAEEF6] text-xs font-semibold text-slate-700 hover:bg-[#F5F3FF] hover:text-[#6D28D9]"><Phone className="h-3.5 w-3.5" />Call</a>
                  <Button size="sm" variant="secondary" icon={Check} onClick={() => updateLead(l.id, { followUpDone: true })}>Mark done</Button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

import PageHeader from '../../components/common/PageHeader';
import Table from '../../components/common/Table';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import useLeads from '../../hooks/useLeads';
import { TEAM } from '../../data/mockLeads';
import { formatCompactINR } from '../../utils/helpers';

export default function Team() {
  const { leads } = useLeads();
  const rows = TEAM.map((m) => {
    const mine = leads.filter((l) => l.owner === m.name); const won = mine.filter((l) => l.status === 'Won');
    return { ...m, assigned: mine.length, won: won.length, revenue: won.reduce((a, l) => a + l.value, 0), rate: mine.length ? Math.round((won.length / mine.length) * 100) : 0 };
  }).sort((a, b) => b.revenue - a.revenue);

  return (
    <>
      <PageHeader title="Team" subtitle="Leaderboard ranked by closed revenue." />
      <div className="card overflow-hidden">
        <Table rows={rows} columns={[
          { key: 'name', label: 'Member', render: (r) => <div className="flex items-center gap-3"><Avatar name={r.name} size="sm" /><div><p className="font-medium text-navy">{r.name}</p><p className="text-xs text-slate-500">{r.email}</p></div></div> },
          { key: 'role', label: 'Role', render: (r) => <Badge className="bg-slate-50 text-slate-700 ring-slate-200">{r.role}</Badge> },
          { key: 'assigned', label: 'Assigned' }, { key: 'won', label: 'Won' },
          { key: 'rate', label: 'Conversion', render: (r) => `${r.rate}%` },
          { key: 'revenue', label: 'Revenue', render: (r) => <span className="font-semibold text-navy">{formatCompactINR(r.revenue)}</span> },
        ]} />
      </div>
    </>
  );
}

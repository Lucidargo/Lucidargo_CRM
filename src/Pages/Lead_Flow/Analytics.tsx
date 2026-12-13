import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../../components/common/PageHeader';
import LeadsChart from '../../components/dashboard/LeadsChart';
import Table from '../../components/common/Table';
import useLeads from '../../hooks/useLeads';
import { SOURCES, STATUSES, STATUS_COLORS } from '../../utils/constants';
import { formatCompactINR } from '../../utils/helpers';

export default function Analytics() {
  const { leads } = useLeads();
  const [days, setDays] = useState(30);
  const scoped = useMemo(() => leads.filter((l) => Date.now() - new Date(l.createdAt).getTime() <= days * 86400000), [leads, days]);

  // Funnel: each stage counts leads that reached it or beyond
  const order = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won'];
  const funnel = order.map((s, i) => ({ name: s, count: scoped.filter((l) => order.indexOf(l.status) >= i).length }));

  const bySource = SOURCES.slice(0, 7).map((s) => {
    const g = scoped.filter((l) => l.source === s); const won = g.filter((l) => l.status === 'Won');
    return { id: s, source: s, leads: g.length, won: won.length, rate: g.length ? `${Math.round((won.length / g.length) * 100)}%` : '0%', revenue: formatCompactINR(won.reduce((a, l) => a + l.value, 0)) };
  }).sort((a, b) => b.leads - a.leads);

  return (
    <>
      <PageHeader title="Analytics" subtitle="Funnel, sources and trends for the selected period."
        actions={<select value={days} onChange={(e) => setDays(Number(e.target.value))} className="input !w-auto" aria-label="Date range"><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={45}>Last 45 days</option></select>} />
      <div className="grid lg:grid-cols-2 gap-4">
        <section className="card p-5">
          <h2 className="font-semibold text-navy mb-3">Conversion funnel</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={funnel} layout="vertical" margin={{ left: 10, right: 16 }}>
              <CartesianGrid horizontal={false} stroke="#EEF0F4" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#94A3B8' }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 12, fill: '#475569' }} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]}>{funnel.map((f) => <Cell key={f.name} fill={STATUS_COLORS[f.name]} />)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="card p-5"><h2 className="font-semibold text-navy mb-3">Lead volume</h2><LeadsChart leads={scoped} days={Math.min(days, 30)} /></section>
        <section className="card lg:col-span-2 overflow-hidden">
          <h2 className="font-semibold text-navy p-5 pb-2">Source performance</h2>
          <Table rows={bySource} columns={[
            { key: 'source', label: 'Source', className: 'font-medium text-navy' }, { key: 'leads', label: 'Leads' }, { key: 'won', label: 'Won' }, { key: 'rate', label: 'Conversion' }, { key: 'revenue', label: 'Revenue' },
          ]} />
        </section>
      </div>
    </>
  );
}

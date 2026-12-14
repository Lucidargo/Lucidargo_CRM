import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CalendarClock,
  ChevronRight,
  IndianRupee,
  Layers,
  Percent,
  PieChart as PieIcon,
  Plus,
  Sparkles,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import KpiCard from '../../components/dashboard/KpiCard';
import LeadsChart from '../../components/dashboard/LeadsChart';
import SourceChart from '../../components/dashboard/SourceChart';
import Avatar from '../../components/common/Avatar';
import { Skeleton } from '../../components/common/Loader';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import useAuth from '../../hooks/useAuth';
import useLeads from '../../hooks/useLeads';
import { OWNERS } from '../../utils/constants';
import { formatCompactINR, formatDate, isSameDay } from '../../utils/helpers';

interface PanelProps {
  title: string;
  icon?: any;
  iconTone?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  delayMs?: number;
}

const Panel = ({
  title,
  icon: Icon,
  iconTone = 'bg-[#EEF2FF] text-[#4F46E5]',
  action,
  children,
  className = '',
  delayMs = 0,
}: PanelProps) => (
  <section
    style={{ animationDelay: `${delayMs}ms` }}
    className={`card animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300 ${className}`}
  >
    <div className="flex items-center justify-between gap-3 mb-4">
      <div className="flex items-center gap-2.5 min-w-0">
        {Icon && (
          <span className={`w-8 h-8 rounded-[5px] flex items-center justify-center shrink-0 ${iconTone}`}>
            <Icon className="h-4 w-4 stroke-[2.2]" />
          </span>
        )}
        <h2 className="text-[15px] font-bold text-[#1E1B4B] truncate">{title}</h2>
      </div>
      {action}
    </div>
    {children}
  </section>
);

export default function Dashboard() {
  const { user } = useAuth();
  const { leads, loading, error, reload } = useLeads();
  const navigate = useNavigate();
  const [chartDays, setChartDays] = useState(30);

  const s = useMemo(() => {
    const won = leads.filter((l: any) => l.status === 'Won');
    const qualified = leads.filter((l: any) => ['Qualified', 'Proposal', 'Proposal Shared', 'Got Mail Approval'].includes(l.status));
    const hot = leads.filter((l: any) => l.score === 'Hot');
    const today = new Date();

    const sourceCounts: Record<string, number> = {};
    (leads as any[]).forEach((l: any) => {
      const key = l.source || 'Other';
      sourceCounts[key] = (sourceCounts[key] || 0) + 1;
    });
    const sources = Object.entries(sourceCounts).map(([name, value]) => ({ name, value }));

    const recent = [...leads]
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    const pipelineValue = leads
      .filter((l: any) => !['Won', 'Lost'].includes(l.status))
      .reduce((acc: number, l: any) => acc + (Number(l.value) || 0), 0);

    const teamTop = OWNERS.map((owner) => {
      const mine = leads.filter((l: any) => l.owner === owner);
      const mineWon = mine.filter((l: any) => l.status === 'Won');
      const pct = mine.length ? Math.round((mineWon.length / mine.length) * 100) : 0;
      return { owner, assigned: mine.length, won: mineWon.length, pct };
    }).sort((a, b) => b.won - a.won);

    return {
      total: leads.length,
      today: leads.filter((l: any) => isSameDay(l.createdAt, today)).length,
      won: won.length,
      qualifiedCount: qualified.length,
      hotCount: hot.length,
      pipelineValue,
      rate: leads.length ? Math.round((won.length / leads.length) * 100) : 0,
      revenue: won.reduce((a: number, l: any) => a + (Number(l.value) || 0), 0),
      sources,
      due: leads.filter((l: any) => !l.followUpDone && isSameDay(l.followUp, today)),
      recent,
      teamTop,
    };
  }, [leads]);

  const firstName = (user?.name || 'Rajesh D').split(' ')[0];
  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64 rounded-[5px]" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-36 rounded-[5px]" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-[5px]" />
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-6">
      {/* Top Header matching Screenshot 2 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#1E1B4B] tracking-tight flex items-center gap-2">
            <span>Good Morning, {firstName}</span>
            <span role="img" aria-label="wave">👋</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            Here&apos;s what&apos;s happening with your leads, companies and performance today.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-2 h-10 px-3.5 rounded-[5px] bg-white border border-[#EAEEF6] text-xs font-semibold text-slate-600 shadow-2xs">
            <Calendar className="h-3.5 w-3.5 text-[#6D28D9]" />
            <span>{todayLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/leads')}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[5px] bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] hover:opacity-95 text-white text-xs font-bold shadow-md shadow-violet-500/20 transition active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.4]" />
            <span>New Lead</span>
          </button>
        </div>
      </div>

      {/* Row 1: 5 Pastel Gradient KPI Cards with Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          label="Total Leads"
          value={s.total}
          icon={Users}
          delta={12}
          hint="vs last month"
          tone="blue"
          to="/leads"
          delayMs={0}
          sparkline={[18, 22, 19, 28, 34, 31, 45, s.total]}
        />
        <KpiCard
          label="New Today"
          value={s.today}
          icon={UserPlus}
          delta={100}
          hint="since midnight"
          tone="violet"
          to="/leads"
          delayMs={50}
          sparkline={[1, 2, 1, 3, 2, 4, 2, Math.max(1, s.today)]}
        />
        <KpiCard
          label="Converted"
          value={s.won}
          icon={Trophy}
          delta={8}
          hint="closed won"
          tone="emerald"
          to="/pipeline"
          delayMs={100}
          sparkline={[2, 3, 2, 5, 4, 6, 7, Math.max(2, s.won)]}
        />
        <KpiCard
          label="Conversion Rate"
          value={`${s.rate}%`}
          icon={Percent}
          delta={4}
          hint="leads to won"
          tone="amber"
          to="/analytics"
          delayMs={150}
          sparkline={[8, 10, 9, 12, 11, 13, 12, Math.max(5, s.rate)]}
        />
        <KpiCard
          label="Revenue"
          value={formatCompactINR(s.revenue)}
          icon={IndianRupee}
          delta={15}
          hint="closed deals"
          tone="rose"
          to="/billing"
          delayMs={200}
          sparkline={[12, 19, 16, 26, 24, 34, 31, 42]}
        />
      </div>

      {/* Row 2: Dual-Curve Leads Trend + Donut Source Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Panel
          title={`Leads in the last ${chartDays} days`}
          icon={TrendingUp}
          className="lg:col-span-2"
          delayMs={140}
          action={
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 text-[11px] font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                  Total Leads
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                  Converted
                </span>
              </div>
              <select
                value={chartDays}
                onChange={(e) => setChartDays(Number(e.target.value))}
                className="h-8 px-2.5 rounded-[5px] bg-[#F8FAFC] border border-[#EAEEF6] text-xs font-semibold text-slate-600 focus:outline-none focus:border-[#6D28D9] cursor-pointer"
                aria-label="Chart range"
              >
                <option value={30}>This Month (30d)</option>
                <option value={14}>Last 14 Days</option>
                <option value={7}>Last 7 Days</option>
              </select>
            </div>
          }
        >
          <LeadsChart leads={leads} days={chartDays} />
        </Panel>

        <Panel
          title="Where leads come from"
          icon={PieIcon}
          iconTone="bg-[#F5F3FF] text-[#6D28D9]"
          delayMs={180}
        >
          <SourceChart data={s.sources} />
        </Panel>
      </div>

      {/* Row 3: 4 Pastel Gradient Summary Cards matching Screenshot 2's Middle Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => navigate('/pipeline')}
          className="stats-box animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
          style={{ animationDelay: '200ms' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-[5px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
              <Layers className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-slate-500">Active Pipeline</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{formatCompactINR(s.pipelineValue)}</p>
              <p className="text-[10.5px] text-slate-400 font-medium truncate">Open stage value</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-[#F8FAFC] group-hover:bg-[#EEF2FF] text-slate-400 group-hover:text-[#4F46E5] flex items-center justify-center shrink-0 transition">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>

        <div
          onClick={() => navigate('/pipeline')}
          className="stats-box pastel-emerald animate-fade-up bg-gradient-to-br from-[#EEFCF4] to-[#DDF5E8] border border-[#C5EED7] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
          style={{ animationDelay: '240ms' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="pastel-icon w-11 h-11 rounded-[5px] bg-[#C8F3DB] text-[#059669] flex items-center justify-center shrink-0">
              <Trophy className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-emerald-700">Qualified &amp; Proposal</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{s.qualifiedCount} Deals</p>
              <p className="text-[10.5px] text-emerald-700/80 font-medium truncate">Ready for closing</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-white/80 text-emerald-600 flex items-center justify-center shrink-0">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>

        <div
          onClick={() => navigate('/leads')}
          className="stats-box pastel-amber animate-fade-up bg-gradient-to-br from-[#FFF9EB] to-[#FDEFC8] border border-[#FCE1A6] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
          style={{ animationDelay: '280ms' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="pastel-icon w-11 h-11 rounded-[5px] bg-[#FDE6B0] text-[#D97706] flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-amber-800">Hot Priority Leads</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{s.hotCount} Active</p>
              <p className="text-[10.5px] text-amber-700/80 font-medium truncate">High conversion intent</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-white/80 text-amber-600 flex items-center justify-center shrink-0">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>

        <div
          onClick={() => navigate('/follow-ups')}
          className="stats-box pastel-violet animate-fade-up bg-gradient-to-br from-[#F6F2FF] to-[#EAE0FF] border border-[#D9CAFD] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
          style={{ animationDelay: '320ms' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="pastel-icon w-11 h-11 rounded-[5px] bg-[#E3D3FF] text-[#6D28D9] flex items-center justify-center shrink-0">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#5B21B6]">Follow-ups Today</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{s.due.length} Scheduled</p>
              <p className="text-[10.5px] text-[#6D28D9]/80 font-medium truncate">Calls &amp; demos queued</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-white/80 text-[#6D28D9] flex items-center justify-center shrink-0">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Row 4: 3-Panel Bottom Grid matching Screenshot 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Panel 1: Recent Leads */}
        <Panel
          title="Recent Leads"
          icon={Users}
          delayMs={240}
          action={
            <Link to="/leads" className="text-xs font-bold text-[#6D28D9] hover:text-[#4F46E5] inline-flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EEF1F7] text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 px-2">Company</th>
                  <th className="py-2 px-2">Status</th>
                  <th className="py-2 pl-2 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F4FA]">
                {s.recent.map((l: any, idx: number) => (
                  <tr
                    key={l.id}
                    onClick={() => navigate(`/leads?q=${encodeURIComponent(l.company || l.name)}`)}
                    className="hover:bg-[#F8F7FF] transition cursor-pointer"
                  >
                    <td className="py-2.5 pr-2 font-bold text-slate-400 tabular-nums">{idx + 1}</td>
                    <td className="py-2.5 px-2">
                      <p className="font-bold text-[#1E1B4B] truncate max-w-[130px]">{l.company || l.name}</p>
                      <p className="text-[10.5px] text-slate-400 truncate">{l.source || 'Website'}</p>
                    </td>
                    <td className="py-2.5 px-2"><StatusBadge status={l.status} /></td>
                    <td className="py-2.5 pl-2 text-right font-medium text-slate-400 whitespace-nowrap">{formatDate(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        {/* Panel 2: Team Performance & Conversion Margins (Screenshot 2 Middle Bottom Style) */}
        <Panel
          title="Team Performance & Rates"
          icon={TrendingUp}
          iconTone="bg-[#F5F3FF] text-[#6D28D9]"
          delayMs={280}
          action={
            <Link to="/team" className="text-xs font-bold text-[#6D28D9] hover:text-[#4F46E5] inline-flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <div className="space-y-3">
            {s.teamTop.slice(0, 2).map((member, idx) => (
              <div
                key={member.owner}
                onClick={() => navigate('/team')}
                className="stats-box p-3.5 rounded-[5px] border border-[#EAEEF6] bg-[#F8FAFC] hover:bg-[#F5F3FF]/60 flex items-center justify-between gap-3 cursor-pointer transition"
              >
                <div>
                  <p className="text-xs font-bold text-[#1E1B4B]">{member.owner}</p>
                  <p className="text-lg font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">
                    {member.won} / {member.assigned} Won
                  </p>
                  <p className="text-[10.5px] text-slate-400 font-medium">Lead conversion performance</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-[5px] text-xs font-extrabold tabular-nums ${
                    idx === 0 ? 'bg-blue-100 text-[#2563EB]' : 'bg-violet-100 text-[#6D28D9]'
                  }`}
                >
                  {member.pct}%
                </span>
              </div>
            ))}

            <div
              onClick={() => navigate('/analytics')}
              className="stats-box pastel-emerald p-4 rounded-[5px] border border-emerald-200 bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]/70 flex items-center justify-between gap-3 cursor-pointer hover:shadow-sm transition"
            >
              <div>
                <p className="text-xs font-extrabold text-emerald-900">Overall Win Efficiency</p>
                <p className="text-2xl font-black text-emerald-700 tabular-nums mt-0.5">
                  {formatCompactINR(s.revenue)}
                </p>
                <p className="text-[11px] text-emerald-700/80 font-semibold">Closed won commercial value</p>
              </div>
              <span className="px-3 py-1 rounded-[5px] bg-emerald-600 text-white text-xs font-extrabold tabular-nums shadow-xs">
                {s.rate}%
              </span>
            </div>
          </div>
        </Panel>

        {/* Panel 3: Follow-ups Due Today (Screenshot 2 Right Bottom Style) */}
        <Panel
          title="Follow-ups Due Today"
          icon={CalendarClock}
          iconTone="bg-blue-50 text-[#2563EB]"
          delayMs={320}
          action={
            <Link to="/follow-ups" className="text-xs font-bold text-[#6D28D9] hover:text-[#4F46E5] inline-flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          {s.due.length ? (
            <ul className="divide-y divide-[#F1F4FA]">
              {s.due.slice(0, 4).map((l: any) => (
                <li
                  key={l.id}
                  onClick={() => navigate('/follow-ups')}
                  className="flex items-center gap-3 py-2.5 cursor-pointer hover:bg-[#F8FAFC] -mx-2 px-2 rounded-[5px] transition"
                >
                  <Avatar name={l.company || l.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1E1B4B] truncate">{l.company || l.name}</p>
                    <p className="text-[11px] text-slate-400 truncate font-medium">{l.name} &bull; Follow-up</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-[5px] bg-blue-50 text-[#2563EB] text-[10px] font-bold">
                    Today
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={CalendarClock}
              title="Nothing due today"
              text="Follow-ups scheduled for today will show up here."
            />
          )}
        </Panel>
      </div>
    </div>
  );
}

import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Globe,
  Smartphone,
  Package,
  CheckCircle2,
  ExternalLink,
  BarChart3,
  PieChart as PieIcon,
  ShieldCheck,
  Activity,
  ArrowRight,
  Calendar,
  Plus,
  Gauge,
  ChevronRight,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import KpiCard from '../../components/dashboard/KpiCard';
import Avatar from '../../components/common/Avatar';

const DEFAULT_PROJECTS = [
  {
    id: 'PRJ-001',
    projectDate: '2026-10-19',
    websiteName: 'Annai Healthcare Portal',
    workTitle: 'MOBILE APPLICATION',
    domainName: 'annaihealth.app',
    renewalDate: '2026-10-25',
    projectStatus: 'IN PROGRESS',
    completion: 85,
    updatedBy: 'RAJESH',
  },
  {
    id: 'PRJ-002',
    projectDate: '2026-10-16',
    websiteName: 'Pearl Fashions Direct Commerce',
    workTitle: 'WEBSITE',
    domainName: 'pearlfashions.store',
    renewalDate: '2026-11-20',
    projectStatus: 'LIVE',
    completion: 100,
    updatedBy: 'RAJESH',
  },
  {
    id: 'PRJ-003',
    projectDate: '2026-10-14',
    websiteName: 'Velan Fleet Management',
    workTitle: 'SOFTWARE',
    domainName: 'velanfleet.io',
    renewalDate: '2026-10-22',
    projectStatus: 'IN PROGRESS',
    completion: 65,
    updatedBy: 'RAJESH',
  },
  {
    id: 'PRJ-004',
    projectDate: '2026-10-12',
    websiteName: 'Bright Dental Care App',
    workTitle: 'WEBSITE',
    domainName: 'brightdental.in',
    renewalDate: '2026-12-15',
    projectStatus: 'COMPLETED',
    completion: 95,
    updatedBy: 'RAJESH',
  },
];

const getDaysDiff = (dateStr: string) => {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

const formatToDMY = (dStr: string) => {
  if (!dStr) return 'DD/MM/YYYY';
  const parts = dStr.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : dStr;
};

const formatMonthYear = (monthStr: string) => {
  if (!monthStr) return 'October 2026';
  try {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  } catch {
    return 'October 2026';
  }
};

export default function WebAppDashboard() {
  const navigate = useNavigate();

  const [projects] = useState(() => {
    try {
      const saved = localStorage.getItem('website_hub_records_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p: any, idx: number) => ({
            id: p.id || `PRJ-${String(idx + 1).padStart(3, '0')}`,
            projectDate: p.projectDate || '2026-10-19',
            websiteName: p.websiteName || 'Unnamed Project',
            workTitle: p.workTitle || 'WEBSITE',
            domainName: p.domainName || '',
            renewalDate: p.renewalDate || '',
            projectStatus: p.projectStatus || 'IN PROGRESS',
            completion: typeof p.completion === 'number' ? p.completion : 50,
            updatedBy: p.updatedBy || 'RAJESH',
          }));
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_PROJECTS;
  });

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('2026-10');

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSelectedMonth(val);
    if (val) {
      const [year, month] = val.split('-');
      const lastDay = new Date(parseInt(year, 10), parseInt(month, 10), 0).getDate();
      setFromDate(`${val}-01`);
      setToDate(`${val}-${String(lastDay).padStart(2, '0')}`);
    }
  };

  const handleClearDates = () => {
    setFromDate('');
    setToDate('');
  };

  const filteredProjects = useMemo(() => {
    if (!fromDate && !toDate) return projects;
    return projects.filter((p: any) => {
      const checkDate = p.projectDate || p.renewalDate;
      if (!checkDate) return true;
      if (fromDate && checkDate < fromDate) return false;
      if (toDate && checkDate > toDate) return false;
      return true;
    });
  }, [projects, fromDate, toDate]);

  const stats = useMemo(() => {
    const source = filteredProjects;
    const total = source.length;
    const live = source.filter((p: any) => p.projectStatus === 'LIVE' || p.completion === 100).length;
    const inProgress = source.filter((p: any) => p.projectStatus === 'IN PROGRESS' || (p.completion > 0 && p.completion < 100)).length;
    const avgProgress = total > 0 ? Math.round(source.reduce((acc: number, p: any) => acc + (p.completion || 0), 0) / total) : 0;

    let urgentRenewals = 0;
    source.forEach((p: any) => {
      const d = getDaysDiff(p.renewalDate);
      if (d !== null && d <= 15) urgentRenewals++;
    });

    const webCount = source.filter((p: any) => p.workTitle === 'WEBSITE').length;
    const mobileCount = source.filter((p: any) => p.workTitle === 'MOBILE APPLICATION').length;
    const softwareCount = source.filter((p: any) => p.workTitle === 'SOFTWARE').length;

    const webPct = total > 0 ? ((webCount / total) * 100).toFixed(1) : '0.0';
    const mobPct = total > 0 ? ((mobileCount / total) * 100).toFixed(1) : '0.0';

    return { total, live, inProgress, avgProgress, urgentRenewals, webCount, mobileCount, softwareCount, webPct, mobPct };
  }, [filteredProjects]);

  const barChartData = useMemo(() => {
    const source = filteredProjects.length > 0 ? filteredProjects : projects;
    return source.slice(0, 8).map((p: any) => ({
      name: p.websiteName.length > 13 ? `${p.websiteName.slice(0, 11)}…` : p.websiteName,
      fullName: p.websiteName,
      completion: p.completion || 0,
      type: p.workTitle,
      status: p.projectStatus,
    }));
  }, [filteredProjects, projects]);

  const donutData = useMemo(() => {
    const source = filteredProjects.length > 0 ? filteredProjects : projects;
    const web = source.filter((p: any) => p.workTitle === 'WEBSITE').length;
    const mob = source.filter((p: any) => p.workTitle === 'MOBILE APPLICATION').length;
    const soft = source.filter((p: any) => p.workTitle === 'SOFTWARE').length;
    return [
      { name: 'Websites', value: web, color: '#4F46E5' },
      { name: 'Mobile Apps', value: mob, color: '#7C3AED' },
      { name: 'Software', value: soft, color: '#10B981' },
    ].filter((d) => d.value > 0);
  }, [filteredProjects, projects]);

  const donutTotal = donutData.reduce((s, d) => s + d.value, 0);

  return (
    <div className="space-y-5 pb-8">
      {/* Top Header matching Screenshot 2 */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#1E1B4B] tracking-tight flex items-center gap-2">
            <span>Fluid Stack</span>
            <span role="img" aria-label="wave">👋</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            Real-time delivery velocity, cloud deployments and domain renewal telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-white border border-[#EAEEF6] rounded-[5px] shadow-2xs flex items-center h-10 px-3 divide-x divide-slate-200">
            <label className="relative flex items-center gap-1.5 pr-2.5 cursor-pointer select-none group">
              <span className="text-[10px] font-bold text-slate-400 uppercase">From</span>
              <span className="text-xs font-bold text-[#1E1B4B]">
                {fromDate ? formatToDMY(fromDate) : 'DD/MM/YYYY'}
              </span>
              <Calendar className="h-3.5 w-3.5 text-[#6D28D9]" />
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
            </label>

            <label className="relative flex items-center gap-1.5 pl-2.5 cursor-pointer select-none group">
              <span className="text-[10px] font-bold text-slate-400 uppercase">To</span>
              <span className="text-xs font-bold text-[#1E1B4B]">
                {toDate ? formatToDMY(toDate) : 'DD/MM/YYYY'}
              </span>
              <Calendar className="h-3.5 w-3.5 text-[#6D28D9]" />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
            </label>
          </div>

          <label className="relative bg-white border border-[#EAEEF6] rounded-[5px] shadow-2xs flex items-center h-10 px-3.5 gap-2 cursor-pointer hover:bg-[#F5F3FF] transition select-none">
            <span className="text-xs font-bold text-[#1E1B4B]">
              {selectedMonth ? formatMonthYear(selectedMonth) : 'October 2026'}
            </span>
            <Calendar className="h-3.5 w-3.5 text-[#6D28D9]" />
            <input
              type="month"
              value={selectedMonth}
              onChange={handleMonthChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
          </label>

          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={handleClearDates}
              className="h-10 px-3 bg-white hover:bg-rose-50 border border-[#EAEEF6] hover:border-rose-200 rounded-[5px] text-slate-500 hover:text-rose-600 text-xs font-bold transition cursor-pointer"
              title="Reset date range filter"
            >
              Clear
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/web-app/app-suite')}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[5px] bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] hover:opacity-95 text-white text-xs font-bold shadow-md shadow-violet-500/20 transition active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.4]" />
            <span>Open FluidStack</span>
          </button>
        </div>
      </div>

      {/* Row 1: 5 Pastel Gradient KPI Cards with Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          label="Total Builds"
          value={stats.total}
          icon={Globe}
          delta={14}
          hint={`${stats.webCount}W · ${stats.mobileCount}M · ${stats.softwareCount}S`}
          tone="blue"
          to="/web-app/app-suite"
          delayMs={0}
          sparkline={[2, 3, 2, 4, 3, 5, 4, Math.max(2, stats.total)]}
        />
        <KpiCard
          label="Live Builds"
          value={stats.live}
          icon={CheckCircle2}
          delta={100}
          hint="uptime SLA"
          tone="emerald"
          to="/web-app/app-suite"
          delayMs={50}
          sparkline={[1, 1, 2, 2, 3, 3, 4, Math.max(1, stats.live)]}
        />
        <KpiCard
          label="In Progress"
          value={stats.inProgress}
          icon={Activity}
          hint="active sprints"
          tone="violet"
          to="/web-app/app-suite"
          delayMs={100}
          sparkline={[3, 2, 4, 3, 5, 4, 3, Math.max(1, stats.inProgress)]}
        />
        <KpiCard
          label="Readiness"
          value={`${stats.avgProgress}%`}
          icon={Gauge}
          delta={9}
          hint="completion"
          tone="amber"
          to="/web-app/app-suite"
          delayMs={150}
          sparkline={[45, 52, 58, 64, 71, 78, 82, Math.max(20, stats.avgProgress)]}
        />
        <KpiCard
          label="Renewals"
          value={stats.urgentRenewals > 0 ? `${stats.urgentRenewals} Due` : 'All Safe'}
          icon={ShieldCheck}
          hint="telemetry watch"
          tone="rose"
          to="/web-app/renewals"
          delayMs={200}
          sparkline={[5, 4, 6, 3, 4, 2, 3, Math.max(1, stats.urgentRenewals)]}
        />
      </div>

      {/* Row 2: Completion Bar Chart + Workload Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section
          style={{ animationDelay: '140ms' }}
          className="card animate-fade-up lg:col-span-2 bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[5px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
                <BarChart3 className="h-4 w-4 stroke-[2.2]" />
              </span>
              <div>
                <h2 className="text-[15px] font-bold text-[#1E1B4B]">Project Completion &amp; Delivery Velocity</h2>
                <p className="text-[11px] text-slate-400 font-medium">
                  {(fromDate || toDate) ? `Filtered range (${filteredProjects.length} items)` : 'Real-time readiness across active infrastructure'}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-[5px] bg-[#F5F3FF] text-[#6D28D9] border border-violet-200/70">
              Avg: {stats.avgProgress}%
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 16 }}>
                <defs>
                  <linearGradient id="fluidBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6D28D9" />
                    <stop offset="100%" stopColor="#4F46E5" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF1F7" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(109, 40, 217, 0.05)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white/95 backdrop-blur-md text-[#1E1B4B] text-xs p-3.5 rounded-[5px] shadow-xl border border-[#EAEEF6]">
                          <p className="font-extrabold text-sm mb-1.5">{data.fullName}</p>
                          <div className="flex items-center justify-between gap-4 text-slate-500">
                            <span>Completion:</span>
                            <span className="font-extrabold text-[#6D28D9]">{data.completion}%</span>
                          </div>
                          <div className="flex items-center justify-between gap-4 text-slate-500 mt-0.5">
                            <span>Type:</span>
                            <span className="font-semibold text-[#1E1B4B]">{data.type}</span>
                          </div>
                          <div className="flex items-center justify-between gap-4 text-slate-500 mt-0.5">
                            <span>Status:</span>
                            <span className="font-semibold text-emerald-600">{data.status}</span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="completion" radius={[5, 5, 0, 0]} fill="url(#fluidBarGrad)" maxBarSize={46} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section
          style={{ animationDelay: '180ms' }}
          className="card animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[5px] bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center">
                <PieIcon className="h-4 w-4 stroke-[2.2]" />
              </span>
              <h2 className="text-[15px] font-bold text-[#1E1B4B]">Workload Distribution</h2>
            </div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {filteredProjects.length} Assets
            </span>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 my-auto">
            <div className="relative w-44 h-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} innerRadius={52} outerRadius={76} paddingAngle={3} dataKey="value" stroke="none">
                    {donutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-extrabold text-[#1E1B4B] leading-none">{filteredProjects.length}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total</span>
              </div>
            </div>

            <ul className="w-full flex-1 space-y-2.5 text-xs">
              {donutData.map((item) => {
                const pct = donutTotal > 0 ? ((item.value / donutTotal) * 100).toFixed(1) : '0.0';
                return (
                  <li key={item.name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="font-medium text-slate-700 truncate">{item.name}</span>
                    <span className="ml-auto font-bold text-[#1E1B4B] tabular-nums">{item.value}</span>
                    <span className="text-[11px] text-slate-400 tabular-nums w-10 text-right">{pct}%</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>

      {/* Row 3: 4 Pastel Gradient Summary Cards matching Screenshot 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => navigate('/web-app/app-suite')}
          style={{ animationDelay: '200ms' }}
          className="stats-box animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-[5px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
              <Globe className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-slate-500">Web Platforms</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{stats.webCount} Active</p>
              <p className="text-[10.5px] text-slate-400 font-medium truncate">Websites &amp; Portals</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-[#F8FAFC] group-hover:bg-[#EEF2FF] text-slate-400 group-hover:text-[#4F46E5] flex items-center justify-center shrink-0 transition">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>

        <div
          onClick={() => navigate('/web-app/app-suite')}
          style={{ animationDelay: '240ms' }}
          className="stats-box pastel-emerald animate-fade-up bg-gradient-to-br from-[#EEFCF4] to-[#DDF5E8] border border-[#C5EED7] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="pastel-icon w-11 h-11 rounded-[5px] bg-[#C8F3DB] text-[#059669] flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-emerald-700">Production Live</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{stats.live} Deployed</p>
              <p className="text-[10.5px] text-emerald-700/80 font-medium truncate">100% uptime verified</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-white/80 text-emerald-600 flex items-center justify-center shrink-0">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>

        <div
          onClick={() => navigate('/web-app/app-suite')}
          style={{ animationDelay: '280ms' }}
          className="stats-box pastel-amber animate-fade-up bg-gradient-to-br from-[#FFF9EB] to-[#FDEFC8] border border-[#FCE1A6] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="pastel-icon w-11 h-11 rounded-[5px] bg-[#FDE6B0] text-[#D97706] flex items-center justify-center shrink-0">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-amber-800">Mobile Apps</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{stats.mobileCount} Builds</p>
              <p className="text-[10.5px] text-amber-700/80 font-medium truncate">iOS &amp; Android pipelines</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-white/80 text-amber-600 flex items-center justify-center shrink-0">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>

        <div
          onClick={() => navigate('/web-app/renewals')}
          style={{ animationDelay: '320ms' }}
          className="stats-box pastel-violet animate-fade-up bg-gradient-to-br from-[#F6F2FF] to-[#EAE0FF] border border-[#D9CAFD] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="pastel-icon w-11 h-11 rounded-[5px] bg-[#E3D3FF] text-[#6D28D9] flex items-center justify-center shrink-0">
              <Package className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#5B21B6]">Software Suites</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{stats.softwareCount} Systems</p>
              <p className="text-[10.5px] text-[#6D28D9]/80 font-medium truncate">Custom cloud engines</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-white/80 text-[#6D28D9] flex items-center justify-center shrink-0">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Row 4: 3-Panel Bottom Grid matching Screenshot 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Panel 1: Active Client Infrastructure */}
        <section
          style={{ animationDelay: '240ms' }}
          className="card animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[5px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
                <Globe className="h-4 w-4" />
              </span>
              <h2 className="text-[15px] font-bold text-[#1E1B4B]">Active Infrastructure</h2>
            </div>
            <Link
              to="/web-app/app-suite"
              className="text-xs font-bold text-[#6D28D9] hover:text-[#4F46E5] inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EEF1F7] text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-2">Project</th>
                  <th className="py-2 px-1.5">Progress</th>
                  <th className="py-2 pl-1.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F4FA]">
                {filteredProjects.slice(0, 5).map((p: any) => (
                  <tr
                    key={p.id}
                    onClick={() => navigate('/web-app/app-suite')}
                    className="hover:bg-[#F8F7FF] transition cursor-pointer"
                  >
                    <td className="py-2.5 pr-2">
                      <p className="font-bold text-[#1E1B4B] truncate max-w-[130px]">{p.websiteName}</p>
                      <p className="text-[10.5px] text-slate-400 truncate">{p.domainName || p.id}</p>
                    </td>
                    <td className="py-2.5 px-1.5 min-w-[75px]">
                      <div className="text-[10.5px] font-bold text-[#1E1B4B] mb-1">{p.completion || 0}%</div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED]"
                          style={{ width: `${p.completion || 0}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-2.5 pl-1.5 text-right">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-[5px] text-[10px] font-bold uppercase ${
                          p.projectStatus === 'LIVE' || p.projectStatus === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : p.projectStatus === 'IN PROGRESS'
                            ? 'bg-violet-50 text-[#6D28D9]'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {p.projectStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Panel 2: Stack Velocity & Health (Screenshot 2 Middle Bottom Panel) */}
        <section
          style={{ animationDelay: '280ms' }}
          className="card animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300 space-y-3 flex flex-col justify-between"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[5px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
              <BarChart3 className="h-4 w-4" />
            </span>
            <h2 className="text-[15px] font-bold text-[#1E1B4B]">Stack Velocity &amp; Health</h2>
          </div>

          <div className="space-y-3 flex-1 flex flex-col justify-center">
            <div className="stats-box p-3.5 rounded-[5px] border border-[#EAEEF6] bg-[#F8FAFC] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1E1B4B]">Web Infrastructure</p>
                <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{stats.webCount} Builds</p>
                <p className="text-[11px] text-slate-400 font-medium">Websites &amp; Cloud Portals</p>
              </div>
              <span className="px-2.5 py-1 rounded-[5px] bg-blue-100 text-[#2563EB] text-xs font-extrabold tabular-nums">
                {stats.webPct}%
              </span>
            </div>

            <div className="stats-box p-3.5 rounded-[5px] border border-[#EAEEF6] bg-[#F8FAFC] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1E1B4B]">Mobile &amp; App Builds</p>
                <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{stats.mobileCount} Builds</p>
                <p className="text-[11px] text-slate-400 font-medium">Native &amp; hybrid deployments</p>
              </div>
              <span className="px-2.5 py-1 rounded-[5px] bg-violet-100 text-[#6D28D9] text-xs font-extrabold tabular-nums">
                {stats.mobPct}%
              </span>
            </div>

            <div className="stats-box pastel-emerald p-4 rounded-[5px] border border-emerald-200 bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]/70 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-emerald-900">Overall Delivery Readiness</p>
                <p className="text-2xl font-black text-emerald-700 tabular-nums mt-0.5">{stats.avgProgress}% Ready</p>
                <p className="text-[11px] text-emerald-700/80 font-semibold">Across {stats.total} active projects</p>
              </div>
              <span className="px-3 py-1 rounded-[5px] bg-emerald-600 text-white text-xs font-extrabold tabular-nums shadow-xs">
                {stats.live}/{stats.total} Live
              </span>
            </div>
          </div>
        </section>

        {/* Panel 3: Domain Renewals Watch (Screenshot 2 Right Bottom Panel) */}
        <section
          style={{ animationDelay: '320ms' }}
          className="card animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300 flex flex-col"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[5px] bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <Clock className="h-4 w-4" />
              </span>
              <h2 className="text-[15px] font-bold text-[#1E1B4B]">Renewals Watch</h2>
            </div>
            <Link
              to="/web-app/renewals"
              className="text-xs font-bold text-[#6D28D9] hover:text-[#4F46E5] inline-flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="divide-y divide-[#F1F4FA] flex-1">
            {filteredProjects.slice(0, 4).map((p: any) => {
              const days = getDaysDiff(p.renewalDate);
              const isCritical = days !== null && days <= 5;
              const isUrgent = days !== null && days <= 15;

              return (
                <li
                  key={p.id}
                  onClick={() => navigate('/web-app/renewals')}
                  className="flex items-center gap-3 py-3 cursor-pointer hover:bg-[#F8FAFC] -mx-2 px-2 rounded-[5px] transition"
                >
                  <Avatar name={p.websiteName} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1E1B4B] truncate">{p.websiteName}</p>
                    <p className="text-[11px] text-slate-400 truncate font-medium flex items-center gap-1">
                      <span>{p.domainName || 'No domain'}</span>
                      {p.domainName && <ExternalLink className="h-2.5 w-2.5 inline" />}
                    </p>
                  </div>
                  {days !== null ? (
                    <span
                      className={`px-2 py-0.5 rounded-[5px] text-[10px] font-bold shrink-0 ${
                        isCritical
                          ? 'bg-rose-50 text-rose-600'
                          : isUrgent
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {days < 0 ? `${Math.abs(days)}d late` : days === 0 ? 'Today' : `${days}d`}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-[5px] bg-slate-100 text-slate-500 text-[10px] font-bold">—</span>
                  )}
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}

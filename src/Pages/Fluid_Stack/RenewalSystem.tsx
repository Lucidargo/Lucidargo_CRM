import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Search,
  Calendar,
  Bell,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Globe,
  Smartphone,
  Package,
  AlertTriangle,
  Plus,
  RotateCw,
  LayoutGrid,
  List,
  ArrowUpRight,
  Clock,
  Activity,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import KpiCard from '../../components/dashboard/KpiCard';
import Avatar from '../../components/common/Avatar';
import ThemeToggle from '../../components/common/ThemeToggle';

/* ─────────────────────────────────────────────────────────
   Date helpers & Urgency calculation
───────────────────────────────────────────────────────── */
export const getDaysRemaining = (renewalDate: string) => {
  if (!renewalDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(renewalDate);
  target.setHours(0, 0, 0, 0);
  const diff = target.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const formatDateDisplay = (dateStr: string) => {
  if (!dateStr) return '—';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
};

export const getDateOffset = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

const DEFAULT_RECORDS = [
  {
    id: 'PRJ-001',
    websiteName: 'Annai Healthcare Portal',
    workTitle: 'MOBILE APPLICATION',
    domainName: 'annaihealth.app',
    renewalDate: getDateOffset(2),
    status: 'CRITICAL',
    updatedBy: 'RAJESH',
  },
  {
    id: 'PRJ-002',
    websiteName: 'Pearl Fashions Direct',
    workTitle: 'WEBSITE',
    domainName: 'pearlfashions.store',
    renewalDate: getDateOffset(11),
    status: 'WARNING',
    updatedBy: 'PRIYA',
  },
  {
    id: 'PRJ-003',
    websiteName: 'Velan Fleet Management',
    workTitle: 'SOFTWARE',
    domainName: 'velanfleet.io',
    renewalDate: getDateOffset(48),
    status: 'SAFE',
    updatedBy: 'KARTHIK',
  },
  {
    id: 'PRJ-004',
    websiteName: 'Bright Dental Care',
    workTitle: 'WEBSITE',
    domainName: 'brightdental.in',
    renewalDate: getDateOffset(135),
    status: 'SAFE',
    updatedBy: 'RAJESH',
  },
];

export default function RenewalSystem() {
  const navigate = useNavigate();

  const [records, setRecords] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('website_hub_records_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p: any, i: number) => ({
            ...p,
            id: p.id || `PRJ-${String(i + 1).padStart(3, '0')}`,
            websiteName: p.websiteName || 'Client Asset',
            workTitle: p.workTitle || 'WEBSITE',
            domainName: p.domainName || `${(p.websiteName || 'asset').toLowerCase().replace(/\s+/g, '')}.com`,
            renewalDate: p.renewalDate || getDateOffset(1),
            status: p.status || 'SAFE',
            updatedBy: p.updatedBy || 'RAJESH',
          }));
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_RECORDS;
  });

  const [activeFilter, setActiveFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'UPCOMING'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'soonest' | 'name'>('soonest');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Add Asset Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDomain, setNewDomain] = useState('');
  const [newType, setNewType] = useState('WEBSITE');
  const [newDate, setNewDate] = useState(getDateOffset(365));

  const saveRecords = (updated: any[]) => {
    setRecords(updated);
    try {
      localStorage.setItem('website_hub_records_v2', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const stats = useMemo(() => {
    let critical = 0;
    let warning = 0;
    let upcoming = 0;

    records.forEach((r) => {
      const days = getDaysRemaining(r.renewalDate);
      if (days === null) return;
      if (days <= 5) critical++;
      else if (days <= 15) warning++;
      else upcoming++;
    });

    const total = records.length;
    const safePct = total > 0 ? Math.round(((total - critical) / total) * 100) : 100;

    return { critical, warning, upcoming, total, safePct };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const list = records.filter((r) => {
      const days = getDaysRemaining(r.renewalDate);

      if (activeFilter === 'CRITICAL' && (days === null || days > 5)) return false;
      if (activeFilter === 'WARNING' && (days === null || days <= 5 || days > 15)) return false;
      if (activeFilter === 'UPCOMING' && (days === null || days <= 15)) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match = [r.websiteName, r.domainName, r.updatedBy, r.workTitle]
          .some((f) => f && String(f).toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') {
        return String(a.websiteName || '').localeCompare(String(b.websiteName || ''));
      }
      const da = getDaysRemaining(a.renewalDate) ?? 9999;
      const db = getDaysRemaining(b.renewalDate) ?? 9999;
      return da - db;
    });
  }, [records, activeFilter, searchQuery, sortBy]);

  const handleDateUpdate = (id: string, newVal: string) => {
    if (!newVal) return;
    const days = getDaysRemaining(newVal) ?? 0;
    const targetStatus = days <= 5 ? 'CRITICAL' : days <= 15 ? 'WARNING' : 'SAFE';
    const updated = records.map((r) => (r.id === id ? { ...r, renewalDate: newVal, status: targetStatus } : r));
    saveRecords(updated);
    toast.success('Renewal date updated');
  };

  const handleQuickRenewOneYear = (item: any) => {
    const base = item.renewalDate ? new Date(item.renewalDate) : new Date();
    const today = new Date();
    const start = base < today ? today : base;
    start.setFullYear(start.getFullYear() + 1);
    const nextIso = start.toISOString().split('T')[0];
    const updated = records.map((r) =>
      r.id === item.id ? { ...r, renewalDate: nextIso, status: 'SAFE' } : r
    );
    saveRecords(updated);
    toast.success(`Renewed ${item.websiteName} for +1 Year (${formatDateDisplay(nextIso)})`);
  };

  const handleToggleStatus = (id: string, currentStatus: string) => {
    const cycle: Record<string, string> = { SAFE: 'WARNING', WARNING: 'CRITICAL', CRITICAL: 'SAFE' };
    const nextStatus = cycle[currentStatus] || 'SAFE';
    const updated = records.map((r) => (r.id === id ? { ...r, status: nextStatus } : r));
    saveRecords(updated);
    toast.success(`Status updated to ${nextStatus}`);
  };

  const handleDeleteAsset = (id: string) => {
    saveRecords(records.filter((r) => r.id !== id));
    toast.success('Asset removed from renewal watch');
  };

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      toast.error('Please enter an asset or client name');
      return;
    }
    const days = getDaysRemaining(newDate) ?? 365;
    const computedStatus = days <= 5 ? 'CRITICAL' : days <= 15 ? 'WARNING' : 'SAFE';
    const created = {
      id: `PRJ-${String(records.length + 1).padStart(3, '0')}`,
      projectDate: new Date().toISOString().slice(0, 10),
      websiteName: newName.trim(),
      workTitle: newType,
      domainName: newDomain.trim() || `${newName.trim().toLowerCase().replace(/\s+/g, '')}.com`,
      renewalDate: newDate,
      projectStatus: 'LIVE',
      completion: 100,
      status: computedStatus,
      updatedBy: 'RAJESH',
    };
    saveRecords([created, ...records]);
    setNewName('');
    setNewDomain('');
    setNewDate(getDateOffset(365));
    setShowAddModal(false);
    toast.success(`Added ${created.websiteName} to Renewal Telemetry`);
  };

  const critPct = stats.total ? (stats.critical / stats.total) * 100 : 0;
  const warnPct = stats.total ? (stats.warning / stats.total) * 100 : 0;
  const safeBarPct = stats.total ? (stats.upcoming / stats.total) * 100 : 100;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#F4F6FB] text-slate-800 overflow-hidden font-sans select-none">
      {/* ══════════════════════════════════════════════════════════
          TOP EXECUTIVE COMMAND BAR (Lucidargo + 5px Radius)
      ══════════════════════════════════════════════════════════ */}
      <header className="h-[72px] px-4 sm:px-6 bg-white/95 backdrop-blur-md border-b border-[#EAEEF6] flex items-center justify-between gap-3 shrink-0 z-20 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/web-app')}
            className="w-9 h-9 rounded-[5px] border border-[#EAEEF6] bg-[#F8FAFC] hover:bg-[#F5F3FF] text-slate-500 hover:text-[#6D28D9] flex items-center justify-center transition cursor-pointer shrink-0"
            title="Back to Fluid Stack Dashboard"
          >
            <X className="h-4 w-4 stroke-[2.2]" />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-[5px] bg-gradient-to-br from-[#F5F3FF] to-[#EEF2FF] border border-violet-200/70 p-1.5 flex items-center justify-center shrink-0">
              <img src="/Logo.png" alt="Lucidargo" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold text-[#1E1B4B] tracking-tight truncate">
                  Renewal Telemetry Radar
                </h1>
                <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[5px] bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Watch
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium truncate hidden sm:block">
                Domain, SSL, hosting &amp; software expiry monitoring &bull; lucidargo.com
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search domain, client, owner..."
              className="h-9 pl-9 pr-7 text-xs font-medium text-slate-700 placeholder:text-slate-400 bg-[#F6F8FC] border border-[#E6EAF4] rounded-[5px] outline-none w-56 lg:w-64 focus:bg-white focus:border-[#6D28D9] transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
              >
                ×
              </button>
            )}
          </div>

          <ThemeToggle compact className="h-9" />

          <button
            type="button"
            onClick={() => navigate('/web-app/app-suite')}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-[5px] border border-[#EAEEF6] bg-white hover:bg-[#F5F3FF] text-xs font-bold text-[#1E1B4B] transition cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[#6D28D9]" />
            <span>FluidStack</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[5px] bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] hover:opacity-95 text-white text-xs font-bold shadow-md shadow-violet-500/20 transition active:scale-95 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.4]" />
            <span>Add Asset</span>
          </button>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════
          SCROLLABLE COMMAND BODY
      ══════════════════════════════════════════════════════════ */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
        {/* Row 1: 5 Pastel Gradient KPI Cards with Sparklines */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div onClick={() => setActiveFilter(activeFilter === 'CRITICAL' ? 'ALL' : 'CRITICAL')}>
            <KpiCard
              label="Critical (0–5d)"
              value={stats.critical}
              icon={AlertTriangle}
              hint="immediate action"
              tone="rose"
              delayMs={0}
              sparkline={[1, 3, 2, 4, 2, 3, 1, Math.max(1, stats.critical)]}
              className={activeFilter === 'CRITICAL' ? 'ring-2 ring-rose-500' : ''}
            />
          </div>
          <div onClick={() => setActiveFilter(activeFilter === 'WARNING' ? 'ALL' : 'WARNING')}>
            <KpiCard
              label="Warning (6–15d)"
              value={stats.warning}
              icon={Bell}
              hint="follow-up due"
              tone="amber"
              delayMs={50}
              sparkline={[2, 2, 3, 1, 4, 2, 3, Math.max(1, stats.warning)]}
              className={activeFilter === 'WARNING' ? 'ring-2 ring-amber-500' : ''}
            />
          </div>
          <div onClick={() => setActiveFilter(activeFilter === 'UPCOMING' ? 'ALL' : 'UPCOMING')}>
            <KpiCard
              label="Healthy (15d+)"
              value={stats.upcoming}
              icon={CheckCircle2}
              delta={100}
              hint="safe threshold"
              tone="emerald"
              delayMs={100}
              sparkline={[3, 4, 4, 5, 6, 6, 7, Math.max(1, stats.upcoming)]}
              className={activeFilter === 'UPCOMING' ? 'ring-2 ring-emerald-500' : ''}
            />
          </div>
          <div onClick={() => setActiveFilter('ALL')}>
            <KpiCard
              label="Tracked Assets"
              value={stats.total}
              icon={Globe}
              hint="websites & apps"
              tone="blue"
              delayMs={150}
              sparkline={[2, 3, 4, 4, 5, 6, 6, Math.max(1, stats.total)]}
              className={activeFilter === 'ALL' ? 'ring-2 ring-[#4F46E5]' : ''}
            />
          </div>
          <KpiCard
            label="Health Score"
            value={`${stats.safePct}%`}
            icon={ShieldCheck}
            delta={stats.safePct >= 80 ? 12 : -5}
            hint="non-critical SLA"
            tone="violet"
            delayMs={200}
            sparkline={[75, 80, 78, 86, 88, 92, 90, Math.max(20, stats.safePct)]}
          />
        </div>

        {/* Row 2: Telemetry Urgency Bar & Filter Controls */}
        <div className="card animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-4 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4" style={{ animationDelay: '120ms' }}>
          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL' as const, label: `All (${stats.total})`, activeCls: 'bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-xs' },
              { id: 'CRITICAL' as const, label: `Critical (${stats.critical})`, activeCls: 'bg-rose-600 text-white shadow-xs' },
              { id: 'WARNING' as const, label: `Warning (${stats.warning})`, activeCls: 'bg-amber-500 text-white shadow-xs' },
              { id: 'UPCOMING' as const, label: `Healthy (${stats.upcoming})`, activeCls: 'bg-emerald-600 text-white shadow-xs' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`h-8 px-3 rounded-[5px] text-xs font-bold transition cursor-pointer ${
                  activeFilter === tab.id
                    ? tab.activeCls
                    : 'bg-[#F8FAFC] text-slate-600 hover:bg-[#F5F3FF] hover:text-[#1E1B4B] border border-[#EAEEF6]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Center: Live Telemetry Distribution Bar */}
          <div className="flex-1 max-w-md space-y-1.5">
            <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-500">
              <span className="flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-[#6D28D9]" />
                Portfolio Urgency Distribution
              </span>
              <span className="text-[#1E1B4B]">{stats.safePct}% Healthy</span>
            </div>
            <div className="h-2.5 w-full rounded-[5px] bg-slate-100 overflow-hidden flex gap-0.5 p-0.5">
              {critPct > 0 && <div style={{ width: `${critPct}%` }} className="h-full bg-rose-500 rounded-[5px] transition-all duration-500" />}
              {warnPct > 0 && <div style={{ width: `${warnPct}%` }} className="h-full bg-amber-400 rounded-[5px] transition-all duration-500" />}
              {safeBarPct > 0 && <div style={{ width: `${safeBarPct}%` }} className="h-full bg-emerald-500 rounded-[5px] transition-all duration-500" />}
            </div>
          </div>

          {/* Right: Mobile search + Sort + View Mode */}
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter..."
              className="md:hidden h-8 px-2.5 text-xs bg-[#F8FAFC] border border-[#EAEEF6] rounded-[5px] w-36"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'soonest' | 'name')}
              className="h-8 px-2.5 rounded-[5px] bg-[#F8FAFC] border border-[#EAEEF6] text-xs font-semibold text-slate-600 cursor-pointer"
              aria-label="Sort renewals"
            >
              <option value="soonest">Sort: Soonest Due</option>
              <option value="name">Sort: Name A–Z</option>
            </select>

            <div className="flex items-center bg-[#F8FAFC] border border-[#EAEEF6] rounded-[5px] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-[5px] transition cursor-pointer ${viewMode === 'grid' ? 'bg-white text-[#6D28D9] shadow-2xs' : 'text-slate-400 hover:text-slate-600'}`}
                title="Grid View"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-[5px] transition cursor-pointer ${viewMode === 'table' ? 'bg-white text-[#6D28D9] shadow-2xs' : 'text-slate-400 hover:text-slate-600'}`}
                title="Table View"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Row 3: Grid or Table View */}
        {filteredRecords.length === 0 ? (
          <div className="card bg-white border border-[#EAEEF6] rounded-[5px] p-14 text-center shadow-card">
            <div className="w-12 h-12 rounded-[5px] bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-extrabold text-[#1E1B4B]">No Renewal Assets Match Your Filter</h3>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Try switching filters or add a new website/domain to track.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('ALL');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-[5px] bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white text-xs font-bold cursor-pointer"
            >
              Show All Assets
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredRecords.map((item, idx) => {
              const days = getDaysRemaining(item.renewalDate);
              const isCritical = days !== null && days <= 5;
              const isWarning = days !== null && days > 5 && days <= 15;

              const dueBadge =
                days === null
                  ? 'NO DATE'
                  : days < 0
                  ? `OVERDUE ${Math.abs(days)}D`
                  : days === 0
                  ? 'DUE TODAY'
                  : `DUE IN ${days}D`;

              const statusDisplay = item.status || (isCritical ? 'CRITICAL' : isWarning ? 'WARNING' : 'SAFE');
              const lifePct = days === null ? 50 : Math.min(100, Math.max(4, Math.round((Math.max(0, days) / 365) * 100)));

              return (
                <div
                  key={item.id}
                  style={{ animationDelay: `${Math.min(idx * 50, 300)}ms` }}
                  className="card animate-fade-up bg-white rounded-[5px] border border-[#EAEEF6] shadow-card overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group"
                >
                  {/* Urgency Top Accent Strip */}
                  <div
                    className={`h-1.5 w-full ${
                      isCritical
                        ? 'bg-gradient-to-r from-rose-500 to-pink-500 animate-critical-radar'
                        : isWarning
                        ? 'bg-gradient-to-r from-amber-400 to-orange-500 animate-warning-glow'
                        : 'bg-gradient-to-r from-emerald-400 to-teal-500'
                    }`}
                  />

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    {/* Header Row: Avatar + Type + Countdown */}
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar name={item.websiteName || 'Asset'} size="md" />
                          <div className="min-w-0">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6D28D9]">
                              {item.workTitle === 'MOBILE APPLICATION' ? (
                                <Smartphone className="h-3 w-3" />
                              ) : item.workTitle === 'SOFTWARE' ? (
                                <Package className="h-3 w-3" />
                              ) : (
                                <Globe className="h-3 w-3" />
                              )}
                              {item.workTitle || 'WEBSITE'}
                            </span>
                            <h3 className="text-sm font-extrabold text-[#1E1B4B] truncate leading-snug mt-0.5">
                              {item.websiteName}
                            </h3>
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-[5px] text-[10px] font-extrabold tracking-wide uppercase shrink-0 border ${
                            isCritical
                              ? 'bg-rose-50 border-rose-200 text-rose-600'
                              : isWarning
                              ? 'bg-amber-50 border-amber-200 text-amber-700'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          }`}
                        >
                          {dueBadge}
                        </span>
                      </div>

                      {/* Domain URL */}
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <a
                          href={item.domainName?.startsWith('http') ? item.domainName : `https://${item.domainName}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#6D28D9] truncate"
                        >
                          <span className="truncate">{item.domainName || '—'}</span>
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                        </a>
                        <span className="text-[10px] font-bold text-slate-400">{item.id}</span>
                      </div>

                      {/* 365d Remaining Health Bar */}
                      <div className="mt-3.5 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                          <span>Renewal Cycle Health</span>
                          <span className="text-[#1E1B4B]">{days !== null ? `${Math.max(0, days)}d left` : '—'}</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-[5px] overflow-hidden">
                          <div
                            className={`h-full rounded-[5px] transition-all duration-500 ${
                              isCritical ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-gradient-to-r from-[#4F46E5] to-[#10B981]'
                            }`}
                            style={{ width: `${lifePct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Recessed Date & Status Box */}
                    <div className="p-3 rounded-[5px] bg-[#F8FAFC] border border-[#EAEEF6] flex items-center justify-between gap-2">
                      <label className="cursor-pointer group/date" title="Click to change renewal date">
                        <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                          Renewal Date
                        </div>
                        <div className="text-xs font-extrabold text-[#1E1B4B] group-hover/date:text-[#6D28D9] mt-0.5 flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-[#6D28D9]" />
                          <span>{formatDateDisplay(item.renewalDate)}</span>
                        </div>
                        <input
                          type="date"
                          value={item.renewalDate || ''}
                          onChange={(e) => handleDateUpdate(item.id, e.target.value)}
                          className="sr-only"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => handleToggleStatus(item.id, statusDisplay)}
                        className="text-right cursor-pointer"
                        title="Click to cycle status"
                      >
                        <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                          Status
                        </div>
                        <div
                          className={`text-[11px] font-extrabold uppercase mt-0.5 ${
                            statusDisplay === 'CRITICAL'
                              ? 'text-rose-600'
                              : statusDisplay === 'WARNING'
                              ? 'text-amber-600'
                              : 'text-emerald-600'
                          }`}
                        >
                          {statusDisplay}
                        </div>
                      </button>
                    </div>

                    {/* Footer: Owner + 1-Click Renew + Delete */}
                    <div className="pt-1 flex items-center justify-between gap-2 border-t border-[#F1F4FA]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-[#1E1B4B] text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                          {(item.updatedBy || 'R')[0].toUpperCase()}
                        </span>
                        <span className="text-[11px] font-bold text-slate-600 truncate">{item.updatedBy || 'RAJESH'}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuickRenewOneYear(item)}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-[5px] bg-[#F5F3FF] hover:bg-[#6D28D9] text-[#6D28D9] hover:text-white border border-violet-200/80 text-[10.5px] font-bold transition cursor-pointer"
                          title="Extend renewal by +1 year"
                        >
                          <RotateCw className="h-3 w-3" />
                          <span>+1 Yr</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAsset(item.id)}
                          className="h-7 w-7 rounded-[5px] border border-[#EAEEF6] text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition cursor-pointer"
                          title="Remove asset"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View */
          <div className="card bg-white border border-[#EAEEF6] rounded-[5px] shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gradient-to-r from-[#1E1B4B] to-[#4F46E5] text-white text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Asset / Client</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Domain</th>
                    <th className="py-3 px-4">Renewal Date</th>
                    <th className="py-3 px-4">Countdown</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F4FA]">
                  {filteredRecords.map((item) => {
                    const days = getDaysRemaining(item.renewalDate);
                    const isCritical = days !== null && days <= 5;
                    const isWarning = days !== null && days > 5 && days <= 15;
                    return (
                      <tr key={item.id} className="hover:bg-[#F8F7FF] transition">
                        <td className="py-3 px-4 font-bold text-[#1E1B4B]">{item.websiteName}</td>
                        <td className="py-3 px-4 text-slate-500 font-semibold">{item.workTitle}</td>
                        <td className="py-3 px-4">
                          <a
                            href={item.domainName?.startsWith('http') ? item.domainName : `https://${item.domainName}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#4F46E5] hover:underline font-semibold"
                          >
                            {item.domainName}
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="date"
                            value={item.renewalDate || ''}
                            onChange={(e) => handleDateUpdate(item.id, e.target.value)}
                            className="h-8 px-2 text-xs font-semibold bg-[#F8FAFC] border border-[#EAEEF6] rounded-[5px]"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-[5px] text-[10.5px] font-bold ${
                              isCritical
                                ? 'bg-rose-50 text-rose-600'
                                : isWarning
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {days === null ? '—' : days < 0 ? `Overdue ${Math.abs(days)}d` : days === 0 ? 'Today' : `${days}d left`}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-700">{item.status || 'SAFE'}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleQuickRenewOneYear(item)}
                            className="px-2.5 py-1 rounded-[5px] bg-[#F5F3FF] hover:bg-[#6D28D9] text-[#6D28D9] hover:text-white text-[11px] font-bold transition cursor-pointer mr-1.5"
                          >
                            +1 Yr Renew
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAsset(item.id)}
                            className="p-1.5 rounded-[5px] text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add Renewal Asset Modal (5px Radius) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#1E1B4B]/40 backdrop-blur-xs" onClick={() => setShowAddModal(false)} />
          <form
            onSubmit={handleCreateAsset}
            className="relative w-full max-w-md bg-white rounded-[5px] border border-[#EAEEF6] shadow-2xl p-6 z-10 space-y-4 animate-fade-up"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#F1F4FA]">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-[5px] bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center">
                  <Clock className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-extrabold text-[#1E1B4B]">Add Renewal Asset</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-[5px] text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Client / Project Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Lucidargo Cloud Portal"
                  className="input"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Domain / Endpoint</label>
                <input
                  type="text"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  placeholder="e.g. lucidargo.com"
                  className="input"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Asset Type</label>
                  <select value={newType} onChange={(e) => setNewType(e.target.value)} className="input">
                    <option value="WEBSITE">WEBSITE</option>
                    <option value="MOBILE APPLICATION">MOBILE APPLICATION</option>
                    <option value="SOFTWARE">SOFTWARE</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Renewal Date</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="input"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F4FA]">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="h-9 px-4 rounded-[5px] bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-[5px] bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                Save Asset
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

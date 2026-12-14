import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Plus, Trash2, X, Download, RotateCcw,
  ExternalLink, ChevronDown, RefreshCw, Monitor, Smartphone, Package, Bell
} from 'lucide-react';
import toast from 'react-hot-toast';
import { downloadCSV } from '../../utils/helpers';
import ThemeToggle from '../../components/common/ThemeToggle';

/* ─────────────────────────────────────────
   Constants
───────────────────────────────────────── */
const STATUS_OPTIONS = [
  'ALL STATUS', 'IN PROGRESS', 'LIVE', 'UNDER REVIEW', 'MAINTENANCE', 'COMPLETED', 'PENDING',
];

const WORK_TILE_OPTIONS = [
  'ALL TYPES', 'WEBSITE', 'MOBILE APPLICATION', 'SOFTWARE',
];

const INITIAL_PROJECT = {
  id: 'PRJ-001',
  projectDate: '2026-10-19',
  websiteName: 'Techvoice: Solutions',
  workTitle: 'WEBSITE',
  domainName: 'domain.com',
  renewalDate: '',
  godaddyUser: '', godaddyPass: '',
  wpUser: '',      wpPass: '',
  projectStatus: 'IN PROGRESS',
  completion: 18,
  zohoAdmin: '',   zohoPass: '',
  cpanelUrl: '',   cpanelUser: '',  cpanelPass: '',
  softwareUser: '', softwarePass: '',
  notes: '',
  updatedBy: 'RAJESH',
  updatedDate: '19-10-2026',
  updatedTime: '09:14 AM',
  isLive: true,
};

/* ─────────────────────────────────────────
   Work Title Icon helper
───────────────────────────────────────── */
const WorkTitleIcon = ({ title, size = 'md' }) => {
  const cls = size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5';
  if (title === 'WEBSITE') return <Monitor className={cls} />;
  if (title === 'MOBILE APPLICATION') return <Smartphone className={cls} />;
  if (title === 'SOFTWARE') return <Package className={cls} />;
  return <Monitor className={cls} />;
};

const workTitleColor = (t) => {
  if (t === 'WEBSITE') return 'bg-blue-50 text-blue-700 border-blue-300';
  if (t === 'MOBILE APPLICATION') return 'bg-violet-50 text-violet-700 border-violet-300';
  if (t === 'SOFTWARE') return 'bg-emerald-50 text-emerald-700 border-emerald-300';
  return 'bg-slate-50 text-slate-600 border-slate-200';
};

/* ─────────────────────────────────────────
   Status Badge
───────────────────────────────────────── */
const StatusBadge = ({ status }) => {
  const map = {
    LIVE:           { pill: 'bg-emerald-50 text-emerald-700 border-emerald-300', dot: 'bg-emerald-500', pulse: true },
    'IN PROGRESS':  { pill: 'bg-blue-50 text-blue-700 border-blue-300',     dot: 'bg-blue-500',     pulse: false },
    'UNDER REVIEW': { pill: 'bg-purple-50 text-purple-700 border-purple-300', dot: 'bg-purple-500',  pulse: false },
    MAINTENANCE:    { pill: 'bg-amber-50 text-amber-800 border-amber-300',    dot: 'bg-amber-500',   pulse: false },
    COMPLETED:      { pill: 'bg-teal-50 text-teal-700 border-teal-300',       dot: 'bg-teal-500',    pulse: false },
    PENDING:        { pill: 'bg-slate-100 text-slate-700 border-slate-300',   dot: 'bg-slate-400',   pulse: false },
  };
  const s = map[status] || map['PENDING'];
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider border ${s.pill}`}>
      <span className={`w-2 h-2 rounded-full ${s.dot} ${s.pulse ? 'animate-pulse ring-2 ring-emerald-200' : ''}`} />
      {status || 'PENDING'}
    </div>
  );
};

/* ─────────────────────────────────────────
   Completion Slider
───────────────────────────────────────── */
const CompletionSlider = ({ value, onChange }) => {
  const num = Math.min(100, Math.max(0, Number(value) || 0));

  const trackColor = () => {
    if (num >= 100) return '#10b981';
    if (num >= 70)  return '#3b82f6';
    if (num >= 40)  return '#f59e0b';
    return '#ef4444';
  };
  const pillColor = () => {
    if (num >= 100) return 'bg-emerald-500 text-white border-emerald-600';
    if (num >= 70)  return 'bg-blue-500 text-white border-blue-600';
    if (num >= 40)  return 'bg-amber-500 text-white border-amber-600';
    return 'bg-rose-500 text-white border-rose-600';
  };

  return (
    <div className="flex flex-col items-center gap-1.5 w-full min-w-[90px]">
      {/* Digit Badge */}
      <div className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md border ${pillColor()}`}>
        {num}%
      </div>
      {/* Slider Track */}
      <div className="relative w-full flex items-center" style={{ height: '14px' }}>
        {/* Background track */}
        <div className="absolute w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${num}%`, background: trackColor() }}
          />
        </div>
        {/* Native input (invisible but functional) */}
        <input
          type="range"
          min="0"
          max="100"
          value={num}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute w-full h-full opacity-0 cursor-pointer z-10"
          style={{ WebkitAppearance: 'none' }}
        />
        {/* Thumb */}
        <div
          className="absolute w-3.5 h-3.5 rounded-full border-2 border-white shadow-md transition-all duration-200 pointer-events-none"
          style={{
            left: `calc(${num}% - 7px)`,
            background: trackColor(),
          }}
        />
      </div>
      {/* Scale hints */}
      <div className="flex justify-between w-full text-[8px] text-slate-400 font-mono leading-none mt-0">
        <span>0</span><span>30</span><span>60</span><span>100</span>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   Main Component
───────────────────────────────────────── */
export default function FluidStack() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem('website_hub_records_v2');
      return saved ? JSON.parse(saved) : [INITIAL_PROJECT];
    } catch { return [INITIAL_PROJECT]; }
  });

  const [statusFilter, setStatusFilter]   = useState('ALL STATUS');
  const [workFilter, setWorkFilter]       = useState('ALL TYPES');
  const [searchQuery, setSearchQuery]     = useState('');
  const [newlyCreatedId, setNewlyCreatedId] = useState(null);
  const [isCommitting, setIsCommitting]   = useState(false);
  const [showAddModal, setShowAddModal]   = useState(false);
  const [addRowCount, setAddRowCount]     = useState('1');
  const [isFullView, setIsFullView]       = useState(true);

  // Independent credential toggle maps
  const [openAuthMap, setOpenAuthMap]     = useState({});
  const [openZohoMap, setOpenZohoMap]     = useState({});

  const tableContainerRef = useRef(null);

  /* ── Persist ── */
  const saveProjects = (updated) => {
    setProjects(updated);
    try { localStorage.setItem('website_hub_records_v2', JSON.stringify(updated)); } catch {}
  };

  /* ── Scroll to new row ── */
  useEffect(() => {
    if (newlyCreatedId && tableContainerRef.current) {
      setTimeout(() => {
        if (tableContainerRef.current) {
          tableContainerRef.current.scrollTop = tableContainerRef.current.scrollHeight;
        }
      }, 80);
    }
  }, [newlyCreatedId]);

  /* ── Cell update ── */
  const handleCellUpdate = (id, field, value) => {
    const now = new Date();
    setProjects((prev) => {
      const updated = prev.map((p) =>
        p.id === id
          ? {
              ...p,
              [field]: value,
              updatedDate: now.toLocaleDateString('en-GB').replace(/\//g, '-'),
              updatedTime: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            }
          : p
      );
      try { localStorage.setItem('website_hub_records_v2', JSON.stringify(updated)); } catch {}
      return updated;
    });
  };

  /* ── Add project: prompt for row count ── */
  const handleAddProject = () => setShowAddModal(true);

  const confirmAddRows = (countStr) => {
    const count = Math.min(50, Math.max(1, parseInt(countStr, 10) || 1));
    const now = new Date();
    const todayISO = now.toISOString().slice(0, 10);
    const todayDMY = now.toLocaleDateString('en-GB').replace(/\//g, '-');
    const timeStr  = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const newRows = Array.from({ length: count }, (_, i) => ({
      id: `PRJ-${String(projects.length + i + 1).padStart(3, '0')}`,
      projectDate: todayISO, websiteName: '', workTitle: 'WEBSITE',
      domainName: '', renewalDate: '',
      godaddyUser: '', godaddyPass: '', wpUser: '', wpPass: '',
      projectStatus: 'IN PROGRESS', completion: 0,
      zohoAdmin: '', zohoPass: '', cpanelUrl: '', cpanelUser: '', cpanelPass: '',
      softwareUser: '', softwarePass: '',
      notes: '', updatedBy: 'RAJESH', updatedDate: todayDMY, updatedTime: timeStr, isLive: true,
    }));

    const updated = [...projects, ...newRows];
    saveProjects(updated);
    setNewlyCreatedId(newRows[0].id);
    setShowAddModal(false);
    setAddRowCount('1');
    toast.success(`${count} project row${count > 1 ? 's' : ''} created`);
  };

  /* ── Delete ── */
  const handleDelete = (id) => {
    saveProjects(projects.filter((p) => p.id !== id));
    toast.success('Project deleted');
  };

  /* ── Commit ── */
  const handleCommit = () => {
    setIsCommitting(true);
    setTimeout(() => {
      saveProjects(projects);
      setIsCommitting(false);
      toast.success('COMMIT SUCCESSFUL: All records saved!', {
        icon: '✓',
        style: { background: '#0B1B3F', color: '#fff', fontWeight: 'bold' },
      });
    }, 400);
  };

  /* ── Export ── */
  const handleExportCSV = () => {
    if (!projects.length) { toast.error('No projects to export'); return; }
    const headers = ['#','Project Date','Website Name','Work Type','Domain','Renewal','GoDaddy User','WP User','Status','Completion','Notes','Updated By','Date'];
    const rows = projects.map((p, i) => [
      i + 1, p.projectDate, p.websiteName, p.workTitle, p.domainName, p.renewalDate,
      p.godaddyUser, p.wpUser, p.projectStatus, `${p.completion}%`,
      `"${(p.notes || '').replace(/"/g, '""')}"`, p.updatedBy, `${p.updatedDate} ${p.updatedTime}`,
    ]);
    downloadCSV(headers, rows, `Website_Hub_${new Date().toISOString().slice(0,10)}.csv`);
    toast.success('Exported to CSV');
  };

  /* ── Reset ── */
  const handleReset = () => {
    if (!window.confirm('Reset to default template?')) return;
    saveProjects([INITIAL_PROJECT]);
    setOpenAuthMap({});
    setOpenZohoMap({});
    toast.success('Reset done');
  };

  /* ── Toggle Auth (G / W) independently ── */
  const toggleAuth = (pid, tab) => {
    const key = `${pid}-${tab}`;
    setOpenAuthMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  /* ── Toggle Zoho (Z / C / S) independently ── */
  const toggleZoho = (pid, tab) => {
    const key = `${pid}-${tab}`;
    setOpenZohoMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  /* ── Navigate close ── */
  const handleClose = () => {
    window.history.length > 1 ? navigate(-1) : navigate('/');
  };

  /* ── Filtered + Ascending date sort ── */
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (statusFilter !== 'ALL STATUS' && p.projectStatus !== statusFilter) return false;
        if (workFilter !== 'ALL TYPES' && p.workTitle !== workFilter) return false;
        if (q) {
          const hit = [p.websiteName, p.domainName, p.godaddyUser, p.wpUser, p.zohoAdmin, p.notes]
            .some((v) => v && String(v).toLowerCase().includes(q));
          if (!hit) return false;
        }
        return true;
      })
      /* ── ASCENDING date (oldest first) ── */
      .sort((a, b) => new Date(a.projectDate || 0).getTime() - new Date(b.projectDate || 0).getTime());
  }, [projects, statusFilter, workFilter, searchQuery]);


  /* ──────────────────────────────────────────────────────── */
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white overflow-hidden">

      {/* ══ Top Bar ══ */}
      <div className="h-14 px-3 sm:px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 select-none">
        {/* Left */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Close */}
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-500 hover:text-slate-800 transition cursor-pointer"
          >
            <X className="h-3.5 w-3.5 stroke-[2.5]" />
          </button>
          <div className="w-px h-5 bg-slate-200" />

          {/* Fluid Stack badge */}
          <div className="h-8 px-3 rounded-full border border-purple-200 bg-purple-50/60 flex items-center gap-1.5 text-purple-700 text-xs font-extrabold tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
            FLUID STACK
          </div>

          {/* ALL STATUS filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 pl-3 pr-7 rounded border border-slate-200 bg-white text-[11px] font-bold text-slate-700 uppercase appearance-none cursor-pointer outline-none hover:bg-slate-50"
            >
              {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>

          {/* Work Tile filter */}
          <div className="relative">
            <select
              value={workFilter}
              onChange={(e) => setWorkFilter(e.target.value)}
              className="h-8 pl-3 pr-7 rounded border border-purple-200 bg-purple-50/60 text-[11px] font-bold text-purple-700 uppercase appearance-none cursor-pointer outline-none hover:bg-purple-100/60"
            >
              {WORK_TILE_OPTIONS.map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-purple-500 pointer-events-none" />
          </div>

          {/* Search */}
          <div className="relative w-52 sm:w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search records..."
              className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded text-slate-700 placeholder:text-slate-400 outline-none focus:bg-white focus:border-slate-300"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle compact />

          {/* Export */}
          <button type="button" onClick={handleExportCSV}
            className="w-8 h-8 rounded border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/60 text-emerald-600 flex items-center justify-center transition cursor-pointer">
            <Download className="h-3.5 w-3.5" />
          </button>

          {/* Reset */}
          <button type="button" onClick={handleReset}
            className="w-8 h-8 rounded border border-rose-200 bg-rose-50/50 hover:bg-rose-100/60 text-rose-500 flex items-center justify-center transition cursor-pointer">
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          {/* Add Project — inline digit entry */}
          <div className="relative flex items-center gap-1.5">
            {showAddModal ? (
              <>
                <input
                  type="number"
                  min="1"
                  max="50"
                  autoFocus
                  value={addRowCount}
                  onChange={(e) => setAddRowCount(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') confirmAddRows(addRowCount);
                    if (e.key === 'Escape') { setShowAddModal(false); setAddRowCount('1'); }
                  }}
                  onBlur={() => { setTimeout(() => { setShowAddModal(false); setAddRowCount('1'); }, 150); }}
                  className="w-14 h-8 text-sm font-black text-center text-[#1E1B4B] border-2 border-[#6D28D9] rounded-[5px] outline-none bg-white animate-dropdown"
                  placeholder="1"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => confirmAddRows(addRowCount)}
                  className="h-8 px-3 rounded-[5px] bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1 transition cursor-pointer"
                >
                  + CREATE
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { setShowAddModal(false); setAddRowCount('1'); }}
                  className="h-8 w-8 rounded border border-slate-200 bg-white text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </>
            ) : (
              <button type="button" onClick={handleAddProject}
                className="h-8 px-3 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1 transition cursor-pointer">
                <Plus className="h-3.5 w-3.5" />ADD PROJECT
              </button>
            )}
          </div>

          {/* Commit */}
          <button type="button" onClick={handleCommit} disabled={isCommitting}
            className="h-8 px-4 rounded-[5px] bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:opacity-95 text-white text-[11px] font-extrabold uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-75">
            {isCommitting && <RefreshCw className="h-3 w-3 animate-spin" />}
            COMMIT
          </button>
        </div>
      </div>

      {/* ══ Table ══ */}
      <div ref={tableContainerRef} className="flex-1 min-h-0 overflow-auto w-full bg-white">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="sticky top-0 z-10">
            <tr className="bg-gradient-to-r from-[#1E1B4B] to-[#4F46E5] text-white uppercase tracking-wider text-[11px] font-bold select-none whitespace-nowrap">
              <th className="py-3 px-3 text-center w-10 border-r border-slate-700/70">#</th>
              <th className="py-3 px-3 border-r border-slate-700/70 min-w-[120px]">PROJECT DATE</th>
              <th className="py-3 px-3.5 border-r border-slate-700/70 min-w-[190px]">COMPANY NAME</th>
              {/* Work Tile Column */}
              <th className="py-3 px-3.5 border-r border-slate-700/70 min-w-[155px]">
                <div className="flex items-center gap-1.5">WORK TILE</div>
              </th>
              <th className="py-3 px-3 border-r border-slate-700/70 min-w-[165px]">DOMAIN NAME</th>
              <th className="py-3 px-3 border-r border-slate-700/70 min-w-[120px] text-center">RENEWAL DATE</th>
              <th className="py-3 px-3.5 border-r border-slate-700/70 min-w-[195px]">AUTH (GODADDY) & WORDPRESS</th>
              <th className="py-3 px-3 border-r border-slate-700/70 min-w-[150px]">PROJECT STATUS</th>
              <th className="py-3 px-3 border-r border-slate-700/70 min-w-[120px] text-center">COMPLETION</th>
              <th className="py-3 px-3.5 border-r border-slate-700/70 min-w-[195px]">ZOHO MAIL & CPANEL</th>
              <th className="py-3 px-3.5 border-r border-slate-700/70 min-w-[190px]">ADDITIONAL NOTES</th>
              <th className="py-3 px-3 border-r border-slate-700/70 min-w-[135px]">UPDATED BY</th>
              <th className="py-3 px-3 text-center min-w-[60px]">ACTIONS</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={13} className="py-24 text-center">
                  <div className="flex flex-col items-center max-w-sm mx-auto">
                    <h3 className="text-sm font-bold text-slate-800 uppercase">No Projects Found</h3>
                    <p className="text-xs text-slate-400 mt-1 mb-5">No records match your current filters.</p>
                    <button type="button" onClick={handleAddProject}
                      className="px-4 py-2 bg-[#0B1B3F] hover:bg-black text-white text-xs font-bold rounded transition cursor-pointer">
                      + ADD PROJECT
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((p, idx) => {
                const rowNum = idx + 1;
                const isNew = p.id === newlyCreatedId;

                const isGOpen = Boolean(openAuthMap[`${p.id}-G`]);
                const isWOpen = Boolean(openAuthMap[`${p.id}-W`]);
                const isZOpen = Boolean(openZohoMap[`${p.id}-Z`]);
                const isCOpen = Boolean(openZohoMap[`${p.id}-C`]);
                const isSOpen = Boolean(openZohoMap[`${p.id}-S`]);

                const hasG  = Boolean(p.godaddyUser || p.godaddyPass);
                const hasW  = Boolean(p.wpUser || p.wpPass);
                const hasZ  = Boolean(p.zohoAdmin || p.zohoPass);
                const hasC  = Boolean(p.cpanelUrl || p.cpanelUser || p.cpanelPass);
                const hasS  = Boolean(p.softwareUser || p.softwarePass);

                return (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition-colors text-slate-700 align-top group">

                    {/* # */}
                    <td className="py-3 px-3 text-center font-bold text-slate-500 border-r border-b border-slate-200 select-none">
                      {rowNum}
                    </td>

                    {/* PROJECT DATE */}
                    <td className="py-3 px-3 border-r border-b border-slate-200 whitespace-nowrap">
                      <input
                        type="date"
                        value={p.projectDate || ''}
                        onChange={(e) => handleCellUpdate(p.id, 'projectDate', e.target.value)}
                        className="text-xs font-semibold text-slate-800 bg-transparent border-0 outline-none cursor-pointer"
                      />
                    </td>

                    {/* COMPANY NAME */}
                    <td className="py-3 px-3.5 border-r border-b border-slate-200">
                      <input
                        type="text"
                        ref={(el) => { if (isNew && el) { el.focus(); el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }}
                        autoFocus={isNew}
                        value={p.websiteName || ''}
                        onChange={(e) => handleCellUpdate(p.id, 'websiteName', e.target.value)}
                        placeholder="Company Name..."
                        className="w-full font-bold text-slate-800 text-xs bg-transparent border-0 outline-none"
                      />
                    </td>

                    {/* WORK TILE - dropdown + animated pill */}
                    <td className="py-2.5 px-3.5 border-r border-b border-slate-200">
                      <div className="relative">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wide border transition-all duration-300 ${workTitleColor(p.workTitle)}`}>
                          <WorkTitleIcon title={p.workTitle} size="sm" />
                          <span>{p.workTitle || 'WEBSITE'}</span>
                          <ChevronDown className="h-2.5 w-2.5 ml-0.5" />
                        </div>
                        <select
                          value={p.workTitle || 'WEBSITE'}
                          onChange={(e) => handleCellUpdate(p.id, 'workTitle', e.target.value)}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        >
                          {WORK_TILE_OPTIONS.filter((w) => w !== 'ALL TYPES').map((w) => (
                            <option key={w} value={w}>{w}</option>
                          ))}
                        </select>
                      </div>
                    </td>

                    {/* DOMAIN NAME */}
                    <td className="py-3 px-3 border-r border-b border-slate-200">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={p.domainName || ''}
                          onChange={(e) => handleCellUpdate(p.id, 'domainName', e.target.value)}
                          placeholder="domain.com"
                          className="flex-1 min-w-0 text-xs font-medium text-slate-700 bg-transparent border-0 outline-none"
                        />
                        {p.domainName && (
                          <a
                            href={p.domainName.startsWith('http') ? p.domainName : `https://${p.domainName}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition shrink-0 cursor-pointer"
                          >
                            <ExternalLink className="h-3.5 w-3.5 stroke-[2]" />
                          </a>
                        )}
                      </div>
                    </td>

                    {/* RENEWAL DATE */}
                    <td className="py-3 px-3 border-r border-b border-slate-200 text-center whitespace-nowrap">
                      <input
                        type="date"
                        value={p.renewalDate || ''}
                        onChange={(e) => handleCellUpdate(p.id, 'renewalDate', e.target.value)}
                        className="text-xs text-slate-700 bg-transparent border-0 outline-none cursor-pointer"
                      />
                    </td>

                    {/* AUTH (GODADDY) & WORDPRESS */}
                    <td className="py-2.5 px-3.5 border-r border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        {[
                          { key: 'G', label: 'G', active: isGOpen, has: hasG, open: () => toggleAuth(p.id, 'G'), cls: isGOpen ? 'bg-emerald-600 ring-2 ring-emerald-300' : 'bg-emerald-500 hover:bg-emerald-600' },
                          { key: 'W', label: 'W', active: isWOpen, has: hasW, open: () => toggleAuth(p.id, 'W'), cls: isWOpen ? 'bg-blue-700 ring-2 ring-blue-300' : 'bg-blue-600 hover:bg-blue-700' },
                        ].map((btn) => (
                          <button key={btn.key} type="button" onClick={btn.open}
                            className={`relative w-6 h-6 rounded-full font-extrabold text-[10px] flex items-center justify-center transition cursor-pointer text-white shadow-sm ${btn.cls}`}>
                            {btn.label}
                            {btn.has && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-white/80 ring-1 ring-current" />}
                          </button>
                        ))}
                        <span className="text-[10px] text-slate-400">
                          {isGOpen && isWOpen ? 'Editing Both' : isGOpen ? 'GoDaddy' : isWOpen ? 'WordPress' : hasG || hasW ? 'Configured' : 'Empty'}
                        </span>
                      </div>

                      {isGOpen && (
                        <div className="mt-2 p-2 bg-emerald-50/60 rounded border border-emerald-200/80 space-y-1 animate-dropdown">
                          <div className="flex justify-between text-[9px] font-extrabold text-emerald-700 uppercase tracking-wider">
                            <span>GODADDY CONTROL</span>
                            <button type="button" onClick={() => toggleAuth(p.id, 'G')} className="text-emerald-500 font-bold">✕</button>
                          </div>
                          <input type="text" value={p.godaddyUser || ''} onChange={(e) => handleCellUpdate(p.id, 'godaddyUser', e.target.value)} placeholder="User" className="w-full text-[11px] bg-white border border-emerald-200 rounded px-1.5 py-0.5 outline-none" />
                          <input type="text" value={p.godaddyPass || ''} onChange={(e) => handleCellUpdate(p.id, 'godaddyPass', e.target.value)} placeholder="Pass" className="w-full text-[11px] bg-white border border-emerald-200 rounded px-1.5 py-0.5 outline-none" />
                        </div>
                      )}

                      {isWOpen && (
                        <div className="mt-2 p-2 bg-blue-50/60 rounded border border-blue-200/80 space-y-1 animate-dropdown">
                          <div className="flex justify-between text-[9px] font-extrabold text-blue-700 uppercase tracking-wider">
                            <span>WORDPRESS ADMIN</span>
                            <button type="button" onClick={() => toggleAuth(p.id, 'W')} className="text-blue-500 font-bold">✕</button>
                          </div>
                          <input type="text" value={p.wpUser || ''} onChange={(e) => handleCellUpdate(p.id, 'wpUser', e.target.value)} placeholder="WP User" className="w-full text-[11px] bg-white border border-blue-200 rounded px-1.5 py-0.5 outline-none" />
                          <input type="text" value={p.wpPass || ''} onChange={(e) => handleCellUpdate(p.id, 'wpPass', e.target.value)} placeholder="WP Pass" className="w-full text-[11px] bg-white border border-blue-200 rounded px-1.5 py-0.5 outline-none" />
                        </div>
                      )}
                    </td>

                    {/* PROJECT STATUS */}
                    <td className="py-3 px-3 border-r border-b border-slate-200">
                      <div className="relative cursor-pointer">
                        <StatusBadge status={p.projectStatus} />
                        <select
                          value={p.projectStatus || 'IN PROGRESS'}
                          onChange={(e) => handleCellUpdate(p.id, 'projectStatus', e.target.value)}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        >
                          {STATUS_OPTIONS.filter((s) => s !== 'ALL STATUS').map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </td>

                    {/* COMPLETION — RANGE SLIDER */}
                    <td className="py-3 px-3 border-r border-b border-slate-200 text-center">
                      <CompletionSlider
                        value={typeof p.completion === 'number' ? p.completion : parseInt(String(p.completion).replace('%', ''), 10) || 0}
                        onChange={(val) => handleCellUpdate(p.id, 'completion', val)}
                      />
                    </td>

                    {/* ZOHO MAIL & CPANEL + SOFTWARE (S) */}
                    <td className="py-2.5 px-3.5 border-r border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        {[
                          { key: 'Z', label: 'Z', active: isZOpen, has: hasZ, open: () => toggleZoho(p.id, 'Z'), cls: isZOpen ? 'bg-amber-600 ring-2 ring-amber-300' : 'bg-amber-500 hover:bg-amber-600', title: 'Zoho Mail' },
                          { key: 'C', label: 'C', active: isCOpen, has: hasC, open: () => toggleZoho(p.id, 'C'), cls: isCOpen ? 'bg-purple-700 ring-2 ring-purple-300' : 'bg-purple-600 hover:bg-purple-700', title: 'cPanel' },
                          { key: 'S', label: 'S', active: isSOpen, has: hasS, open: () => toggleZoho(p.id, 'S'), cls: isSOpen ? 'bg-teal-700 ring-2 ring-teal-300' : 'bg-teal-600 hover:bg-teal-700', title: 'Software Login' },
                        ].map((btn) => (
                          <button key={btn.key} type="button" onClick={btn.open} title={btn.title}
                            className={`relative w-6 h-6 rounded-full font-extrabold text-[10px] flex items-center justify-center transition cursor-pointer text-white shadow-sm ${btn.cls}`}>
                            {btn.label}
                            {btn.has && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-white/80 ring-1 ring-current" />}
                          </button>
                        ))}
                        <span className="text-[10px] text-slate-400">
                          {[isZOpen && 'Zoho', isCOpen && 'cPanel', isSOpen && 'Soft'].filter(Boolean).join(' + ') || (hasZ || hasC || hasS ? 'Configured' : 'Empty')}
                        </span>
                      </div>

                      {isZOpen && (
                        <div className="mt-2 p-2 bg-amber-50/60 rounded border border-amber-200/80 space-y-1 animate-dropdown">
                          <div className="flex justify-between text-[9px] font-extrabold text-amber-700 uppercase tracking-wider">
                            <span>ZOHO SUPER ADMIN</span>
                            <button type="button" onClick={() => toggleZoho(p.id, 'Z')} className="text-amber-500 font-bold">✕</button>
                          </div>
                          <input type="text" value={p.zohoAdmin || ''} onChange={(e) => handleCellUpdate(p.id, 'zohoAdmin', e.target.value)} placeholder="Super Admin" className="w-full text-[11px] bg-white border border-amber-200 rounded px-1.5 py-0.5 outline-none" />
                          <input type="text" value={p.zohoPass || ''} onChange={(e) => handleCellUpdate(p.id, 'zohoPass', e.target.value)} placeholder="Password" className="w-full text-[11px] bg-white border border-amber-200 rounded px-1.5 py-0.5 outline-none" />
                        </div>
                      )}

                      {isCOpen && (
                        <div className="mt-2 p-2 bg-purple-50/60 rounded border border-purple-200/80 space-y-1 animate-dropdown">
                          <div className="flex justify-between text-[9px] font-extrabold text-purple-700 uppercase tracking-wider">
                            <span>CPANEL ACCESS</span>
                            <button type="button" onClick={() => toggleZoho(p.id, 'C')} className="text-purple-500 font-bold">✕</button>
                          </div>
                          <input type="text" value={p.cpanelUrl || ''} onChange={(e) => handleCellUpdate(p.id, 'cpanelUrl', e.target.value)} placeholder="Link / Info" className="w-full text-[11px] bg-white border border-purple-200 rounded px-1.5 py-0.5 outline-none" />
                          <input type="text" value={p.cpanelUser || ''} onChange={(e) => handleCellUpdate(p.id, 'cpanelUser', e.target.value)} placeholder="Username" className="w-full text-[11px] bg-white border border-purple-200 rounded px-1.5 py-0.5 outline-none" />
                          <input type="text" value={p.cpanelPass || ''} onChange={(e) => handleCellUpdate(p.id, 'cpanelPass', e.target.value)} placeholder="Password" className="w-full text-[11px] bg-white border border-purple-200 rounded px-1.5 py-0.5 outline-none" />
                        </div>
                      )}

                      {isSOpen && (
                        <div className="mt-2 p-2 bg-teal-50/60 rounded border border-teal-200/80 space-y-1 animate-dropdown">
                          <div className="flex justify-between text-[9px] font-extrabold text-teal-700 uppercase tracking-wider">
                            <span>SOFTWARE LOGIN</span>
                            <button type="button" onClick={() => toggleZoho(p.id, 'S')} className="text-teal-500 font-bold">✕</button>
                          </div>
                          <input type="text" value={p.softwareUser || ''} onChange={(e) => handleCellUpdate(p.id, 'softwareUser', e.target.value)} placeholder="Username" className="w-full text-[11px] bg-white border border-teal-200 rounded px-1.5 py-0.5 outline-none" />
                          <input type="text" value={p.softwarePass || ''} onChange={(e) => handleCellUpdate(p.id, 'softwarePass', e.target.value)} placeholder="Password" className="w-full text-[11px] bg-white border border-teal-200 rounded px-1.5 py-0.5 outline-none" />
                        </div>
                      )}
                    </td>

                    {/* ADDITIONAL NOTES */}
                    <td className="py-3 px-3.5 border-r border-b border-slate-200">
                      <textarea
                        value={p.notes || ''}
                        onChange={(e) => handleCellUpdate(p.id, 'notes', e.target.value)}
                        placeholder="Add project notes..."
                        rows={2}
                        className="w-full text-xs text-slate-600 placeholder:text-slate-300 bg-transparent border-0 outline-none resize-none leading-relaxed"
                      />
                    </td>

                    {/* UPDATED BY */}
                    <td className="py-3 px-3 border-r border-b border-slate-200 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider bg-rose-600 text-white rounded">{p.updatedBy || 'STAFF'}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">VERIFIED</span>
                      </div>
                      <div className="text-xs font-bold text-slate-800">{p.updatedDate || '—'}</div>
                      <div className="text-[10px] font-semibold text-blue-600 mt-0.5">{p.updatedTime || '—'}</div>
                    </td>

                    {/* ACTIONS */}
                    <td className="py-3 px-3 text-center border-b border-slate-200 whitespace-nowrap">
                      <button type="button" onClick={() => handleDelete(p.id)}
                        className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer">
                        <Trash2 className="h-4 w-4 stroke-[1.75]" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


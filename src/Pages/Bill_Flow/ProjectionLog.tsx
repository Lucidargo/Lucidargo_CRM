import { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Calendar,
  X,
  ChevronDown,
  Check,
  FileSpreadsheet,
  RotateCcw,
  Trash2,
  TrendingUp,
  MapPin,
  Clock,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { downloadCSV } from '../../utils/helpers';
import ThemeToggle from '../../components/common/ThemeToggle';

/* ─────────────────────────────────────────────────────────────
   Available Requirement Categories
───────────────────────────────────────────────────────────── */
const AVAILABLE_REQUIREMENTS = [
  'TELEMARKETING',
  'WEBSITE',
  'FACEBOOK & INSTAGRAM',
  'VIDEO SHOOT',
  'PHOTO SHOOT',
  'WHATSAPP CAMPAIGN',
  'DOMAIN PURCHASE',
  'SEO',
];

/* ─────────────────────────────────────────────────────────────
   Helper: Format Date (DD/MM/YYYY)
───────────────────────────────────────────────────────────── */
const formatDisplayDate = (isoStr) => {
  if (!isoStr) return '';
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return isoStr;
  }
};

/* ─────────────────────────────────────────────────────────────
   Helper: Format Timestamp (e.g. "21-OCT-2026 09:09 AM")
───────────────────────────────────────────────────────────── */
const formatTimestamp = (dateObj = new Date()) => {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = months[dateObj.getMonth()];
  const year = dateObj.getFullYear();
  let hours = dateObj.getHours();
  const minutes = String(dateObj.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const strHours = String(hours).padStart(2, '0');
  return `${day}-${month}-${year} ${strHours}:${minutes} ${ampm}`;
};

/* ─────────────────────────────────────────────────────────────
   Default Sample Projections (Exact Match with User's Spec)
───────────────────────────────────────────────────────────── */
const INITIAL_PROJECTIONS = [
  {
    id: 'PRJ-2026-001',
    date: '2026-10-21',
    clientName: '',
    staff: 'RAJESH',
    timestamp: '21-OCT-2026 09:09 AM',
    requirements: ['TELEMARKETING', 'WEBSITE'],
    billAmount: 0,
    locationAddress: 'ZONE 9 TEYNAMPET, CHENNAI DI...',
    coordinates: 'LAT: 13.036300, LON: 80.24220...',
  },
  {
    id: 'PRJ-2026-002',
    date: '2026-10-20',
    clientName: 'Annai Healthcare Group',
    staff: 'RAJESH',
    timestamp: '20-OCT-2026 11:30 AM',
    requirements: ['WEBSITE', 'SEO'],
    billAmount: 85000,
    locationAddress: 'ANNA NAGAR, MADURAI, TAMIL NADU',
    coordinates: 'LAT: 9.925201, LON: 78.119775',
  },
  {
    id: 'PRJ-2026-003',
    date: '2026-10-19',
    clientName: 'Pearl Fashions Pvt Ltd',
    staff: 'PRIYA',
    timestamp: '19-OCT-2026 02:45 PM',
    requirements: ['FACEBOOK & INSTAGRAM', 'PHOTO SHOOT'],
    billAmount: 62000,
    locationAddress: 'R.S. PURAM, COIMBATORE, TAMIL NADU',
    coordinates: 'LAT: 11.008912, LON: 76.951234',
  },
  {
    id: 'PRJ-2026-004',
    date: '2026-10-18',
    clientName: 'Velan Motors Hub',
    staff: 'KARTHIK',
    timestamp: '18-OCT-2026 10:15 AM',
    requirements: ['WHATSAPP CAMPAIGN', 'TELEMARKETING'],
    billAmount: 48000,
    locationAddress: 'BYPASS ROAD, DINDIGUL, TAMIL NADU',
    coordinates: 'LAT: 10.367312, LON: 77.980291',
  },
];

export default function ProjectionLog() {
  const navigate = useNavigate();
  const tableContainerRef = useRef(null);

  // Persistent projections state
  const [projections, setProjections] = useState(() => {
    try {
      const saved = localStorage.getItem('crm_projection_hub_records_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_PROJECTIONS;
  });

  // Filter States
  const [filterDate, setFilterDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCommitting, setIsCommitting] = useState(false);
  const [newCreatedId, setNewCreatedId] = useState(null);

  // Active Multi-Select Requirements Popover ID
  const [openReqDropdownId, setOpenReqDropdownId] = useState(null);
  const [reqDropdownAnchor, setReqDropdownAnchor] = useState(null);
  const dropdownRef = useRef(null);

  // Save to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem('crm_projection_hub_records_v1', JSON.stringify(projections));
    } catch (e) {
      console.error(e);
    }
  }, [projections]);

  // Close requirement popover on outside click, window/table scroll, or Escape
  useEffect(() => {
    if (!openReqDropdownId) return;

    const handlePointerDown = (e) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target)) return;
      if (e.target.closest('[data-req-trigger]')) return;
      setOpenReqDropdownId(null);
      setReqDropdownAnchor(null);
    };

    const handleScroll = (e) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target)) return;
      setOpenReqDropdownId(null);
      setReqDropdownAnchor(null);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenReqDropdownId(null);
        setReqDropdownAnchor(null);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openReqDropdownId]);

  // Update a single projection field
  const updateProjectionField = (id, field, value) => {
    setProjections((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  // Toggle requirement tag
  const toggleRequirement = (id, req) => {
    setProjections((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const currentReqs = Array.isArray(p.requirements) ? p.requirements : [];
        const exists = currentReqs.includes(req);
        const nextReqs = exists
          ? currentReqs.filter((r) => r !== req)
          : [...currentReqs, req];
        return { ...p, requirements: nextReqs };
      })
    );
  };

  // Remove requirement tag directly
  const removeRequirement = (id, req, e) => {
    e.stopPropagation();
    setProjections((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const currentReqs = Array.isArray(p.requirements) ? p.requirements : [];
        return { ...p, requirements: currentReqs.filter((r) => r !== req) };
      })
    );
  };

  // Add new projection row
  const handleAddProjection = () => {
    const nextSeq = projections.length + 1;
    const now = new Date();
    const newId = `PRJ-${Date.now()}-${String(nextSeq).padStart(3, '0')}`;
    const newProj = {
      id: newId,
      date: now.toISOString().slice(0, 10),
      clientName: '',
      staff: 'RAJESH',
      timestamp: formatTimestamp(now),
      requirements: ['TELEMARKETING', 'WEBSITE'],
      billAmount: 0,
      locationAddress: 'ZONE 9 TEYNAMPET, CHENNAI DI...',
      coordinates: 'LAT: 13.036300, LON: 80.24220...',
    };
    setProjections((prev) => [...prev, newProj]);
    setNewCreatedId(newId);
    toast.success('New projection row created!');
    setTimeout(() => {
      if (tableContainerRef.current) {
        tableContainerRef.current.scrollTop = tableContainerRef.current.scrollHeight;
      }
      const el = document.getElementById(`client-input-${newId}`);
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 60);
  };

  // Delete projection row
  const handleDeleteProjection = (id) => {
    setProjections((prev) => prev.filter((p) => p.id !== id));
    toast.success('Projection row removed');
  };

  // Commit / Save action
  const handleCommit = async () => {
    setIsCommitting(true);
    await new Promise((r) => setTimeout(r, 600));
    try {
      localStorage.setItem('crm_projection_hub_records_v1', JSON.stringify(projections));
    } catch (e) {
      console.error(e);
    }
    setIsCommitting(false);
    toast.success('All projection records saved and synchronized!', {
      icon: '✅',
      style: {
        borderRadius: '10px',
        background: '#0B1B3F',
        color: '#fff',
        fontWeight: 'bold',
      },
    });
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilterDate('');
    setSearchQuery('');
    toast.success('Filters reset');
  };

  // Export to CSV
  const handleExportCSV = () => {
    const exportData = filteredProjections.map((p, idx) => ({
      '#': idx + 1,
      'Projection ID': p.id,
      Date: formatDisplayDate(p.date),
      'Client Name': p.clientName || 'Client Name...',
      Staff: p.staff,
      Timestamp: p.timestamp,
      Requirements: (p.requirements || []).join(', '),
      'Bill Amount (INR)': Number(p.billAmount) || 0,
      'Location Address': p.locationAddress,
      Coordinates: p.coordinates,
    }));

    downloadCSV(exportData, `Projection-Hub-${new Date().toISOString().slice(0, 10)}.csv`);
    toast.success('Projection Hub exported to CSV successfully');
  };

  // Filtered Projections calculation
  const filteredProjections = useMemo(() => {
    return projections.filter((p) => {
      // 1. Date Filter
      if (filterDate && p.date !== filterDate) return false;

      // 2. Search query (search client name, staff, requirements, etc.)
      if (searchQuery) {
        const q = searchQuery.toLowerCase().trim();
        const matches = [
          p.clientName,
          p.staff,
          p.id,
          p.locationAddress,
          ...(p.requirements || []),
        ].some((val) => val && String(val).toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [projections, filterDate, searchQuery]);

  // Aggregate stats
  const totalForecastAmount = useMemo(() => {
    return filteredProjections.reduce((sum, p) => sum + (Number(p.billAmount) || 0), 0);
  }, [filteredProjections]);

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-white overflow-hidden font-sans select-none">
      
      {/* ══════════════════════════════════════════════════════════════
          TOP CONTROLS BAR: EXACT MATCH WITH USER SCREENSHOT
      ══════════════════════════════════════════════════════════════ */}
      <div className="flex items-center gap-3 px-3 py-2.5 bg-white border-b border-slate-200 text-xs font-medium flex-nowrap overflow-x-auto whitespace-nowrap scrollbar-none shrink-0 z-20">
        
        {/* Left Close Button [✕] */}
        <button
          type="button"
          onClick={() => navigate('/billing')}
          title="Exit Projection Hub and return to Billing"
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:border-rose-200 text-slate-500 hover:text-rose-600 transition shadow-2xs cursor-pointer shrink-0"
        >
          <X className="h-4 w-4 stroke-[2.2]" />
        </button>

        {/* • PROJECTION HUB Badge Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50/70 text-amber-900 font-black text-[11px] tracking-wider uppercase shrink-0 shadow-2xs">
          <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
          <span>PROJECTION HUB</span>
        </div>

        {/* Date Filter (--------- ---- [📅]) */}
        <div className="flex items-center bg-slate-50/90 border border-slate-200 rounded-lg px-3 h-9 shrink-0 gap-2 hover:bg-slate-50 transition cursor-pointer">
          <span className="text-[11px] font-bold text-slate-600">
            {filterDate ? formatDisplayDate(filterDate) : '--------- ----'}
          </span>
          <label className="cursor-pointer text-slate-500 hover:text-amber-700">
            <Calendar className="h-3.5 w-3.5" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="sr-only"
            />
          </label>
        </div>

        {/* Search client name... Input */}
        <div className="relative min-w-[200px] max-w-[320px] flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search client name..."
            className="w-full h-9 pl-9 pr-3 bg-slate-50/90 hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder:text-slate-400 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 transition"
          />
        </div>

        {/* RIGHT ACTION BUTTONS */}
        <div className="flex items-center gap-2.5 ml-auto shrink-0 pl-2">
          <ThemeToggle compact className="h-9" />
          
          {/* Export to CSV Icon Button */}
          <button
            type="button"
            onClick={handleExportCSV}
            title="Export Projections to CSV"
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100 transition shrink-0 cursor-pointer shadow-2xs"
          >
            <FileSpreadsheet className="h-4 w-4" />
          </button>

          {/* Reset Filters Icon Button */}
          {(filterDate || searchQuery) && (
            <button
              type="button"
              onClick={handleResetFilters}
              title="Reset Filters"
              className="h-9 w-9 flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50/70 text-rose-600 hover:bg-rose-100 transition shrink-0 cursor-pointer shadow-2xs"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}

          {/* + NEW PROJECTION Button (Dashed/Outlined) */}
          <button
            type="button"
            onClick={handleAddProjection}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 font-black text-xs uppercase tracking-wider transition shadow-2xs cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>NEW PROJECTION</span>
          </button>

          {/* COMMIT Button (Solid Dark Navy / Ink) */}
          <button
            type="button"
            onClick={handleCommit}
            disabled={isCommitting}
            className="h-9 px-6 inline-flex items-center justify-center rounded-lg bg-[#0B1B3F] hover:bg-[#07132B] text-white font-black text-xs uppercase tracking-wider transition shadow-sm cursor-pointer shrink-0 disabled:opacity-60"
          >
            {isCommitting ? (
              <span className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>SAVING...</span>
              </span>
            ) : (
              <span>COMMIT</span>
            )}
          </button>
        </div>

      </div>

      {/* ══════════════════════════════════════════════════════════════
          TABLE DATA CONTAINER: DARK NAVY HEADER & RICH CELLS
      ══════════════════════════════════════════════════════════════ */}
      <div ref={tableContainerRef} className="flex-1 min-h-0 overflow-auto w-full relative">
        <table className="w-full text-left border-collapse text-xs font-sans">
          
          {/* Sticky Solid Dark Navy Header (#0B1B3F) */}
          <thead className="sticky top-0 z-10 shadow-xs">
            <tr className="bg-[#0B1B3F] text-white uppercase tracking-wider text-[11px] font-bold select-none whitespace-nowrap">
              <th className="py-3 px-3 text-center w-12 border-r border-slate-700/60">#</th>
              <th className="py-3 px-4 border-r border-slate-700/60 min-w-[130px]">DATE</th>
              <th className="py-3 px-4 border-r border-slate-700/60 min-w-[200px]">CLIENT NAME</th>
              <th className="py-3 px-4 border-r border-slate-700/60 min-w-[240px]">REQUIREMENT</th>
              <th className="py-3 px-4 border-r border-slate-700/60 min-w-[140px] text-right">BILL AMOUNT (₹)</th>
              <th className="py-3 px-4 border-r border-slate-700/60 min-w-[220px]">LOCATION INFO</th>
              <th className="py-3 px-3 text-center min-w-[70px]">ACT</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 bg-white">
            {filteredProjections.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-20 text-center bg-white">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto text-center">
                    <div className="w-14 h-14 rounded-full border border-dashed border-slate-300 flex items-center justify-center text-slate-300 mb-3">
                      <Sparkles className="h-6 w-6 stroke-[1.5]" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase">NO PROJECTIONS FOUND</h3>
                    <p className="text-xs text-slate-400 mt-1 mb-5">Start by adding a new revenue projection.</p>
                    <button
                      type="button"
                      onClick={handleAddProjection}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1B3F] hover:bg-[#07132B] text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> ADD FIRST PROJECTION
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredProjections.map((p, idx) => {
                const rowNum = idx + 1;
                const billAmount = Number(p.billAmount) || 0;
                const isReqOpen = openReqDropdownId === p.id;

                return (
                  <tr
                    key={p.id}
                    className="hover:bg-amber-50/20 transition-colors group text-slate-700 relative border-l-4 border-l-amber-500"
                  >
                    
                    {/* 1. # Index */}
                    <td className="py-3 px-3 text-center font-bold text-slate-400 border-r border-slate-100/90 select-none">
                      {rowNum}
                    </td>

                    {/* 2. Date */}
                    <td className="py-3 px-4 border-r border-slate-100/90 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800 text-xs">
                          {formatDisplayDate(p.date)}
                        </span>
                        <label className="cursor-pointer text-slate-400 hover:text-amber-600 transition">
                          <Calendar className="h-3.5 w-3.5" />
                          <input
                            type="date"
                            value={p.date}
                            onChange={(e) => updateProjectionField(p.id, 'date', e.target.value)}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </td>

                    {/* 3. Client Name with Staff Pill and Orange Timestamp */}
                    <td className="py-2.5 px-4 border-r border-slate-100/90">
                      <div className="space-y-1">
                        <input
                          id={`client-input-${p.id}`}
                          ref={(el) => {
                            if (p.id === newCreatedId && el) {
                              el.focus();
                            }
                          }}
                          autoFocus={p.id === newCreatedId}
                          type="text"
                          value={p.clientName}
                          onChange={(e) => updateProjectionField(p.id, 'clientName', e.target.value)}
                          placeholder="Client Name..."
                          className={`w-full bg-transparent border rounded px-1.5 py-0.5 text-xs font-bold text-slate-800 placeholder:text-slate-400 transition focus:outline-none ${
                            p.id === newCreatedId
                              ? 'border-amber-500 bg-white ring-2 ring-amber-500/20'
                              : 'border-transparent hover:border-slate-300 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20'
                          }`}
                        />
                        <div className="flex items-center gap-1.5 px-1.5">
                          <span className="bg-[#0B1B3F] text-white text-[9px] font-black px-1.5 py-0.5 rounded tracking-wide uppercase">
                            {p.staff || 'RAJESH'}
                          </span>
                          <span className="text-[10px] font-bold text-[#EA580C] tracking-wide">
                            {p.timestamp || '21-OCT-2026 09:09 AM'}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* 4. Requirement (Peach/Orange Tags with Checkbox Popover) */}
                    <td className="py-2.5 px-4 border-r border-slate-100/90 min-w-[210px]">
                      <div
                        data-req-trigger="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (openReqDropdownId === p.id) {
                            setOpenReqDropdownId(null);
                            setReqDropdownAnchor(null);
                          } else {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const spaceBelow = window.innerHeight - rect.bottom;
                            const spaceAbove = rect.top;
                            const openUp = spaceBelow < 260 && spaceAbove > spaceBelow;
                            const width = Math.max(240, Math.min(rect.width, 320));
                            let left = rect.left;
                            if (left + width > window.innerWidth - 12) {
                              left = window.innerWidth - width - 12;
                            }
                            if (left < 12) left = 12;

                            setOpenReqDropdownId(p.id);
                            setReqDropdownAnchor({
                              top: openUp ? rect.top - 6 : rect.bottom + 6,
                              left,
                              width,
                              openUp,
                            });
                          }
                        }}
                        className="min-h-[32px] p-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center gap-1.5 cursor-pointer transition select-none"
                      >
                        {Array.isArray(p.requirements) && p.requirements.length > 0 ? (
                          p.requirements.map((req) => (
                            <span
                              key={req}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-orange-50 text-orange-700 font-bold text-[9.5px] uppercase tracking-wider border border-orange-200/80 shadow-2xs"
                            >
                              <span>{req}</span>
                              <button
                                type="button"
                                onClick={(e) => removeRequirement(p.id, req, e)}
                                className="hover:text-rose-600 rounded-full transition ml-0.5"
                              >
                                ×
                              </button>
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-400 italic px-1">Select requirements...</span>
                        )}
                        <ChevronDown className="h-3 w-3 text-slate-400 ml-auto shrink-0" />
                      </div>
                    </td>

                    {/* 5. Bill Amount (₹) - Cyan Prefix, Blue Number */}
                    <td className="py-2.5 px-4 border-r border-slate-100/90 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="text-[#00C2FF] font-bold text-sm">₹</span>
                        <input
                          type="number"
                          value={p.billAmount === 0 ? '' : p.billAmount}
                          onChange={(e) => updateProjectionField(p.id, 'billAmount', Number(e.target.value) || 0)}
                          placeholder="0"
                          className="w-24 text-right bg-transparent border border-transparent hover:border-slate-300 focus:border-amber-500 focus:bg-white rounded px-1.5 py-1 text-xs font-bold text-blue-600 tabular-nums focus:outline-none"
                        />
                      </div>
                    </td>

                    {/* 6. Location Info (Purple Address + Slate Coordinates) */}
                    <td className="py-2.5 px-4 border-r border-slate-100/90">
                      <div className="space-y-0.5">
                        <div className="text-[11px] font-bold text-purple-600 uppercase tracking-tight truncate max-w-xs">
                          {p.locationAddress || 'ZONE 9 TEYNAMPET, CHENNAI DI...'}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wide truncate max-w-xs">
                          {p.coordinates || 'LAT: 13.036300, LON: 80.24220...'}
                        </div>
                      </div>
                    </td>

                    {/* 7. Action (Red ✕ Delete Button) */}
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDeleteProjection(p.id)}
                        title="Delete Projection"
                        className="p-1 rounded-md text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                      >
                        <X className="h-4 w-4 stroke-[2.2]" />
                      </button>
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>

        </table>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          FOOTER SUMMARY STATUS BAR (Realtime Forecast Analytics)
      ══════════════════════════════════════════════════════════════ */}
      <div className="bg-[#F8FAFC] border-t border-slate-200 px-5 py-2.5 flex flex-wrap items-center justify-between text-xs text-slate-600 shrink-0 gap-4">
        <div className="flex items-center gap-4 font-medium">
          <span>
            Total Projections: <strong className="text-slate-900">{filteredProjections.length}</strong>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span className="hidden sm:inline">
            Active Staff: <strong className="text-slate-900">RAJESH</strong>
          </span>
        </div>

        <div className="flex items-center gap-6 ml-auto font-bold">
          <div>
            Total Forecasted Value:{' '}
            <span className="text-blue-600 font-black text-sm">
              ₹{totalForecastAmount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Portal-Mounted Requirement Dropdown Popover (Never clipped by overflow) */}
      {openReqDropdownId && reqDropdownAnchor && (() => {
        const activeProj = projections.find((p) => p.id === openReqDropdownId);
        if (!activeProj) return null;
        const currentReqs = Array.isArray(activeProj.requirements) ? activeProj.requirements : [];

        return createPortal(
          <div
            ref={dropdownRef}
            className="fixed bg-white rounded-xl shadow-2xl border border-slate-200/90 py-1.5 z-[99999] animate-dropdown font-sans"
            style={{
              top: reqDropdownAnchor.top,
              left: reqDropdownAnchor.left,
              width: reqDropdownAnchor.width,
              transform: reqDropdownAnchor.openUp ? 'translateY(-100%)' : 'none',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-1.5 text-[10px] font-black uppercase text-slate-400 tracking-wider border-b border-slate-100 flex items-center justify-between">
              <span>Select Requirements</span>
              <span className="text-[9px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">Multi-Select</span>
            </div>
            <div className="max-h-56 overflow-y-auto py-1">
              {AVAILABLE_REQUIREMENTS.map((req) => {
                const isChecked = currentReqs.includes(req);
                return (
                  <button
                    key={req}
                    type="button"
                    onClick={() => toggleRequirement(activeProj.id, req)}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-xs font-bold transition text-left cursor-pointer ${
                      isChecked
                        ? 'bg-orange-50/80 text-orange-800'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{req}</span>
                    <div
                      className={`h-4 w-4 rounded flex items-center justify-center border transition ${
                        isChecked
                          ? 'bg-[#EA580C] border-[#EA580C] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        );
      })()}

    </div>
  );
}

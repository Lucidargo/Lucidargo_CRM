import { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Download,
  RotateCcw,
  Trash2,
  Eye,
  Calendar,
  X,
  ChevronDown,
  Check,
  MapPin,
  TrendingUp,
  Receipt,
  FileSpreadsheet,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatINR, downloadCSV } from '../../utils/helpers';
import ThemeToggle from '../../components/common/ThemeToggle';

/* ─────────────────────────────────────────────────────────────
   Available Leads Requirements for Multi-Tag Checklist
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
   Default Sample Bills Data (matching user's specification)
───────────────────────────────────────────────────────────── */
const INITIAL_BILLS = [
  {
    id: 'BILL-2026-001',
    billDate: '2026-10-20',
    clientName: 'infinium',
    requirements: ['TELEMARKETING', 'WEBSITE'],
    billAmount: 45055,
    gstOption: 'With GST (+18%)',
    receivedPay: 8000,
    thirdParty: 4500,
    outsourcingCost: 4511,
    comments: '',
    followUpDays: 0,
    staff: 'Rajesh',
    liveStatus: 'LIVE',
    locationAddress: 'Allinagaram, Theni, Theni',
    coordinates: 'Lat: 10.016312, Lon: 77.485899',
  },
  {
    id: 'BILL-2026-002',
    billDate: '2026-10-19',
    clientName: 'Annai Hospitals',
    requirements: ['WEBSITE', 'SEO'],
    billAmount: 55000,
    gstOption: 'With GST (+18%)',
    receivedPay: 35000,
    thirdParty: 3500,
    outsourcingCost: 6000,
    comments: 'Phase 1 delivered, AMC pending',
    followUpDays: 2,
    staff: 'Priya',
    liveStatus: 'LIVE',
    locationAddress: 'Anna Nagar, Madurai',
    coordinates: 'Lat: 9.925201, Lon: 78.119775',
  },
  {
    id: 'BILL-2026-003',
    billDate: '2026-10-18',
    clientName: 'Pearl Fashions',
    requirements: ['FACEBOOK & INSTAGRAM', 'PHOTO SHOOT'],
    billAmount: 70000,
    gstOption: 'With GST (+18%)',
    receivedPay: 70000,
    thirdParty: 5000,
    outsourcingCost: 8500,
    comments: 'Festive campaign complete',
    followUpDays: 0,
    staff: 'Rajesh',
    liveStatus: 'CLOSED',
    locationAddress: 'Cross Cut Road, Coimbatore',
    coordinates: 'Lat: 11.016844, Lon: 76.955832',
  },
  {
    id: 'BILL-2026-004',
    billDate: '2026-10-16',
    clientName: 'Velan Motors',
    requirements: ['WHATSAPP CAMPAIGN', 'TELEMARKETING'],
    billAmount: 32000,
    gstOption: 'Without GST (0%)',
    receivedPay: 15000,
    thirdParty: 2000,
    outsourcingCost: 3500,
    comments: 'Diwali offer blast sent',
    followUpDays: 4,
    staff: 'Karthik',
    liveStatus: 'LIVE',
    locationAddress: 'Bypass Road, Dindigul',
    coordinates: 'Lat: 10.367312, Lon: 77.980291',
  },
  {
    id: 'BILL-2026-005',
    billDate: '2026-10-14',
    clientName: 'Bright Dental Care',
    requirements: ['WEBSITE', 'DOMAIN PURCHASE'],
    billAmount: 28000,
    gstOption: 'With GST (+18%)',
    receivedPay: 20000,
    thirdParty: 1500,
    outsourcingCost: 3000,
    comments: 'Domain registration completed',
    followUpDays: 1,
    staff: 'Rajesh',
    liveStatus: 'LIVE',
    locationAddress: 'Periyakulam Main Road, Theni',
    coordinates: 'Lat: 10.015291, Lon: 77.478912',
  },
];

/* ─────────────────────────────────────────────────────────────
   Helper: Format Date to DD/MM/YYYY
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

export default function BillLog() {
  const navigate = useNavigate();
  const tableContainerRef = useRef(null);

  // Local state for bills with persistence
  const [bills, setBills] = useState(() => {
    try {
      const saved = localStorage.getItem('crm_bills_hub_records_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BILLS;
  });

  // Filter States
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [requirementFilter, setRequirementFilter] = useState('');
  const [ratioFilter, setRatioFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCommitting, setIsCommitting] = useState(false);
  const [newCreatedId, setNewCreatedId] = useState(null);

  // Active Multi-Select Requirements Popover (row ID)
  const [openReqDropdownId, setOpenReqDropdownId] = useState(null);
  const [reqDropdownAnchor, setReqDropdownAnchor] = useState(null);
  const dropdownRef = useRef(null);

  // Save to localStorage whenever bills change
  useEffect(() => {
    try {
      localStorage.setItem('crm_bills_hub_records_v2', JSON.stringify(bills));
    } catch (e) {
      console.error(e);
    }
  }, [bills]);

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

  // Update a single bill field
  const updateBillField = (id, field, value) => {
    setBills((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  // Toggle requirement tag for a row
  const toggleRequirement = (id, req) => {
    setBills((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const currentReqs = Array.isArray(b.requirements) ? b.requirements : [];
        const exists = currentReqs.includes(req);
        const nextReqs = exists
          ? currentReqs.filter((r) => r !== req)
          : [...currentReqs, req];
        return { ...b, requirements: nextReqs };
      })
    );
  };

  // Remove a requirement tag directly
  const removeRequirement = (id, req, e) => {
    e.stopPropagation();
    setBills((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const currentReqs = Array.isArray(b.requirements) ? b.requirements : [];
        return { ...b, requirements: currentReqs.filter((r) => r !== req) };
      })
    );
  };

  // Add new bill row
  const handleAddBill = () => {
    const nextSeq = bills.length + 1;
    const newId = `BILL-${Date.now()}-${String(nextSeq).padStart(3, '0')}`;
    const newBill = {
      id: newId,
      billDate: new Date().toISOString().slice(0, 10),
      clientName: '',
      requirements: ['WEBSITE'],
      billAmount: 0,
      gstOption: 'With GST (+18%)',
      receivedPay: 0,
      thirdParty: 0,
      outsourcingCost: 0,
      comments: '',
      followUpDays: 0,
      staff: 'Rajesh',
      liveStatus: 'LIVE',
      locationAddress: 'Allinagaram, Theni, Theni',
      coordinates: 'Lat: 10.016312, Lon: 77.485899',
    };
    setBills((prev) => [...prev, newBill]);
    setNewCreatedId(newId);
    toast.success('New bill row added!');
    setTimeout(() => {
      if (tableContainerRef.current) {
        tableContainerRef.current.scrollTop = tableContainerRef.current.scrollHeight;
      }
      const el = document.getElementById(`bill-client-input-${newId}`);
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 60);
  };

  // Delete bill row
  const handleDeleteBill = (id) => {
    setBills((prev) => prev.filter((b) => b.id !== id));
    toast.success('Bill row removed');
  };

  // Commit / Sync action
  const handleCommit = async () => {
    setIsCommitting(true);
    await new Promise((r) => setTimeout(r, 600));
    try {
      localStorage.setItem('crm_bills_hub_records_v2', JSON.stringify(bills));
    } catch (e) {
      console.error(e);
    }
    setIsCommitting(false);
    toast.success('All bill records saved and synchronized!', {
      icon: '✅',
      style: {
        borderRadius: '10px',
        background: '#04267C',
        color: '#fff',
        fontWeight: 'bold',
      },
    });
  };

  // Reset all filters
  const handleResetFilters = () => {
    setFromDate('');
    setToDate('');
    setStatusFilter('');
    setRequirementFilter('');
    setRatioFilter('');
    setSearchQuery('');
    toast.success('Filters reset');
  };

  // Export to CSV
  const handleExportCSV = () => {
    const exportData = filteredBills.map((b, idx) => {
      const billAmount = Number(b.billAmount) || 0;
      const gstAmount =
        b.gstOption === 'With GST (+18%)' ? Math.round(billAmount * 0.18) : 0;
      const totalBillAmount = billAmount + gstAmount;
      const receivedPay = Number(b.receivedPay) || 0;
      const outstanding = Math.max(0, totalBillAmount - receivedPay);
      const thirdParty = Number(b.thirdParty) || 0;
      const outsourcingCost = Number(b.outsourcingCost) || 0;
      const clientProfit = billAmount - thirdParty - outsourcingCost;

      return {
        '#': idx + 1,
        'Bill ID': b.id,
        'Bills Date': formatDisplayDate(b.billDate),
        'Client Name': b.clientName,
        'Leads Requirements': (b.requirements || []).join(', '),
        'Bill Amount (INR)': billAmount,
        'GST Option': b.gstOption,
        'GST Amount (INR)': gstAmount,
        'Total Bill Amount (INR)': totalBillAmount,
        'Received Pay (INR)': receivedPay,
        'Outstanding (INR)': outstanding,
        'Third Party (INR)': thirdParty,
        'Outsourcing Cost (INR)': outsourcingCost,
        'Client Profit (INR)': clientProfit,
        Comments: b.comments || '',
        'Follow Up Days': b.followUpDays || 0,
        Staff: b.staff || '',
        Status: b.liveStatus || '',
        Location: b.locationAddress || '',
      };
    });

    downloadCSV(exportData, `Bills-Hub-${new Date().toISOString().slice(0, 10)}.csv`);
    toast.success('Bills Hub exported to CSV successfully');
  };

  // Filtered bills calculation
  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      // 1. Date Range
      if (fromDate && b.billDate < fromDate) return false;
      if (toDate && b.billDate > toDate) return false;

      // 2. Status Filter
      if (statusFilter) {
        if (statusFilter === 'with-gst' && b.gstOption !== 'With GST (+18%)') return false;
        if (statusFilter === 'without-gst' && b.gstOption !== 'Without GST (0%)') return false;
        const billAmt = Number(b.billAmount) || 0;
        const gstAmt = b.gstOption === 'With GST (+18%)' ? Math.round(billAmt * 0.18) : 0;
        const tot = billAmt + gstAmt;
        const rec = Number(b.receivedPay) || 0;
        const out = tot - rec;
        if (statusFilter === 'paid' && out > 0) return false;
        if (statusFilter === 'outstanding' && out <= 0) return false;
      }

      // 3. Requirement Filter
      if (requirementFilter) {
        if (!b.requirements || !b.requirements.includes(requirementFilter)) return false;
      }

      // 4. Ratio Filter
      if (ratioFilter) {
        const billAmt = Number(b.billAmount) || 0;
        const third = Number(b.thirdParty) || 0;
        const outCost = Number(b.outsourcingCost) || 0;
        const profit = billAmt - third - outCost;
        const profitMargin = billAmt > 0 ? (profit / billAmt) * 100 : 0;

        if (ratioFilter === 'profit-high' && profitMargin < 70) return false;
        if (ratioFilter === 'profit-med' && (profitMargin < 50 || profitMargin >= 70)) return false;
        if (ratioFilter === 'profit-low' && profitMargin >= 50) return false;
        if (ratioFilter === 'high-volume' && billAmt < 50000) return false;
      }

      // 5. Search Query
      if (searchQuery) {
        const q = searchQuery.toLowerCase().trim();
        const matches = [
          b.clientName,
          b.id,
          b.comments,
          b.staff,
          b.locationAddress,
          ...(b.requirements || []),
        ].some((val) => val && String(val).toLowerCase().includes(q));
        if (!matches) return false;
      }

      return true;
    });
  }, [bills, fromDate, toDate, statusFilter, requirementFilter, ratioFilter, searchQuery]);

  // Aggregate Totals for Summary
  const totals = useMemo(() => {
    return filteredBills.reduce(
      (acc, b) => {
        const billAmt = Number(b.billAmount) || 0;
        const gstAmt = b.gstOption === 'With GST (+18%)' ? Math.round(billAmt * 0.18) : 0;
        const totalBillAmt = billAmt + gstAmt;
        const rec = Number(b.receivedPay) || 0;
        const out = Math.max(0, totalBillAmt - rec);
        const third = Number(b.thirdParty) || 0;
        const outCost = Number(b.outsourcingCost) || 0;
        const profit = billAmt - third - outCost;

        acc.totalBill += billAmt;
        acc.totalGst += gstAmt;
        acc.grandTotal += totalBillAmt;
        acc.totalReceived += rec;
        acc.totalOutstanding += out;
        acc.totalProfit += profit;
        return acc;
      },
      {
        totalBill: 0,
        totalGst: 0,
        grandTotal: 0,
        totalReceived: 0,
        totalOutstanding: 0,
        totalProfit: 0,
      }
    );
  }, [filteredBills]);

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-white overflow-hidden font-sans select-none">
      
      {/* ══════════════════════════════════════════════════════════════
          TOP CONTROLS & FILTER BAR (Matches User's Screenshot 1 & 2)
      ══════════════════════════════════════════════════════════════ */}
      <div className="flex items-center gap-2 px-3 py-2 bg-white border-b border-slate-200 text-xs font-medium flex-nowrap overflow-x-auto whitespace-nowrap scrollbar-none shrink-0 z-20">
        
        {/* Left Close Button [✕] */}
        <button
          type="button"
          onClick={() => navigate('/billing')}
          title="Exit Bills Hub and return to Billing Overview"
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:border-rose-200 text-slate-500 hover:text-rose-600 transition shadow-2xs cursor-pointer shrink-0"
        >
          <X className="h-4 w-4 stroke-[2.2]" />
        </button>

        {/* • BILLS HUB Badge Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50/70 text-amber-900 font-extrabold text-[11px] tracking-wider uppercase shrink-0 shadow-2xs">
          <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
          <span>BILLS HUB</span>
        </div>

        {/* FROM Date Picker */}
        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-2 h-9 shrink-0 gap-1.5">
          <span className="text-[10px] font-bold text-slate-400 tracking-wider">FROM</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
          />
        </div>

        {/* TO Date Picker */}
        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-2 h-9 shrink-0 gap-1.5">
          <span className="text-[10px] font-bold text-slate-400 tracking-wider">TO</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
          />
        </div>

        {/* Status / Type Filter Dropdown (--------- ----) */}
        <div className="relative shrink-0 w-36">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status"
            className="w-full h-9 pl-2.5 pr-6 bg-slate-50/90 hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-bold uppercase tracking-wide text-[10.5px] truncate focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition cursor-pointer"
          >
            <option value="">--------- ----</option>
            <option value="with-gst">WITH GST (+18%)</option>
            <option value="without-gst">WITHOUT GST (0%)</option>
            <option value="paid">FULLY PAID</option>
            <option value="outstanding">HAS OUTSTANDING</option>
          </select>
        </div>

        {/* ALL REQUIREMENTS Filter */}
        <div className="relative shrink-0 w-44">
          <select
            value={requirementFilter}
            onChange={(e) => setRequirementFilter(e.target.value)}
            aria-label="All Requirements"
            className="w-full h-9 pl-2.5 pr-6 bg-slate-50/90 hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-bold uppercase tracking-wide text-[10.5px] truncate focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition cursor-pointer"
          >
            <option value="">ALL REQUIREMENTS</option>
            {AVAILABLE_REQUIREMENTS.map((req) => (
              <option key={req} value={req}>
                {req}
              </option>
            ))}
          </select>
        </div>

        {/* RATIO FILTER */}
        <div className="relative shrink-0 w-36">
          <select
            value={ratioFilter}
            onChange={(e) => setRatioFilter(e.target.value)}
            aria-label="Ratio Filter"
            className="w-full h-9 pl-2.5 pr-6 bg-slate-50/90 hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-bold uppercase tracking-wide text-[10.5px] truncate focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition cursor-pointer"
          >
            <option value="">RATIO FILTER</option>
            <option value="profit-high">PROFIT &gt; 70%</option>
            <option value="profit-med">PROFIT 50% - 70%</option>
            <option value="profit-low">PROFIT &lt; 50%</option>
            <option value="high-volume">HIGH VALUE (₹50k+)</option>
          </select>
        </div>

        {/* SEARCH INPUT */}
        <div className="relative min-w-[140px] max-w-[220px] flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="w-full h-9 pl-8 pr-2.5 bg-slate-50/90 hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder:text-slate-400 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition"
          />
        </div>

        {/* RIGHT ACTION BUTTONS */}
        <div className="flex items-center gap-2 ml-auto shrink-0 pl-2">
          <ThemeToggle compact className="h-9" />
          
          {/* Export to CSV Icon Button */}
          <button
            type="button"
            onClick={handleExportCSV}
            title="Export Bills to CSV"
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100 transition shrink-0 cursor-pointer shadow-2xs"
          >
            <FileSpreadsheet className="h-4 w-4" />
          </button>

          {/* Reset Filters Icon Button */}
          <button
            type="button"
            onClick={handleResetFilters}
            title="Reset Filters"
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50/70 text-rose-600 hover:bg-rose-100 transition shrink-0 cursor-pointer shadow-2xs"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {/* + ADD BILL Button */}
          <button
            type="button"
            onClick={handleAddBill}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider transition shadow-2xs cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>ADD BILL</span>
          </button>

          {/* COMMIT Button (Solid Emerald) */}
          <button
            type="button"
            onClick={handleCommit}
            disabled={isCommitting}
            className="h-9 px-5 inline-flex items-center justify-center rounded-lg bg-[#007A3D] hover:bg-[#006633] text-white font-black text-xs uppercase tracking-wider transition shadow-sm cursor-pointer shrink-0 disabled:opacity-60"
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
          TABLE DATA CONTAINER: EXACT EMERALD HEADER & REALTIME CELLS
      ══════════════════════════════════════════════════════════════ */}
      <div ref={tableContainerRef} className="flex-1 min-h-0 overflow-auto w-full relative">
        <table className="w-full text-left border-collapse text-xs">
          
          {/* Sticky Emerald Green Header */}
          <thead className="sticky top-0 z-10 shadow-xs">
            <tr className="bg-[#007A3D] text-white uppercase tracking-wider text-[11px] font-bold select-none whitespace-nowrap">
              <th className="py-3 px-2 text-center w-10 border-r border-emerald-600/40">#</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[125px]">BILLS DATE</th>
              <th className="py-3 px-3.5 border-r border-emerald-600/40 min-w-[150px]">CLIENT NAME</th>
              <th className="py-3 px-3.5 border-r border-emerald-600/40 min-w-[210px]">LEADS REQUIREMENTS</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[120px] text-right">BILL AMOUNT (₹)</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[145px]">GST OPTION</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[110px] text-right">GST AMOUNT (₹)</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[130px] text-right">TOTAL BILL AMOUNT (₹)</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[120px] text-right">RECEIVED PAY (₹)</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[125px] text-right">OUTSTANDING (₹)</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[120px] text-right">THIRD PARTY (₹)</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[130px] text-right">OUTSOURCING COST (₹)</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[125px] text-right">CLIENT PROFIT (₹)</th>
              <th className="py-3 px-3.5 border-r border-emerald-600/40 min-w-[160px]">COMMENTS</th>
              <th className="py-3 px-2.5 border-r border-emerald-600/40 min-w-[105px] text-center">NO. OF DAYS FOLLOW UP</th>
              <th className="py-3 px-3.5 border-r border-emerald-600/40 min-w-[190px]">LOCATION INFO</th>
              <th className="py-3 px-3 text-center min-w-[80px]">ACT</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 bg-white">
            {filteredBills.length === 0 ? (
              <tr>
                <td colSpan={17} className="py-20 text-center bg-white">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto text-center">
                    <div className="w-14 h-14 rounded-full border border-dashed border-slate-300 flex items-center justify-center text-slate-300 mb-3">
                      <Receipt className="h-6 w-6 stroke-[1.5]" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase">NO BILLS FOUND</h3>
                    <p className="text-xs text-slate-400 mt-1 mb-5">No billing records match your current filter criteria.</p>
                    <button
                      type="button"
                      onClick={handleAddBill}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#007A3D] hover:bg-[#006633] text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> ADD FIRST BILL
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredBills.map((b, idx) => {
                const rowNum = idx + 1;
                const billAmount = Number(b.billAmount) || 0;
                
                // GST Calculation
                const isGst = b.gstOption === 'With GST (+18%)';
                const gstAmount = isGst ? Math.round(billAmount * 0.18) : 0;
                const totalBillAmount = billAmount + gstAmount;

                // Received Pay & Outstanding
                const receivedPay = Number(b.receivedPay) || 0;
                const outstanding = Math.max(0, totalBillAmount - receivedPay);

                // Costs & Profit
                const thirdParty = Number(b.thirdParty) || 0;
                const outsourcingCost = Number(b.outsourcingCost) || 0;
                const clientProfit = billAmount - thirdParty - outsourcingCost;

                const isReqOpen = openReqDropdownId === b.id;

                return (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors group text-slate-700">
                    
                    {/* 1. # Index */}
                    <td className="py-2.5 px-2 text-center font-bold text-slate-400 border-r border-slate-100/90 select-none">
                      {rowNum}
                    </td>

                    {/* 2. Bills Date (Formatted with datepicker trigger) */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-800 text-xs">
                          {formatDisplayDate(b.billDate)}
                        </span>
                        <label className="cursor-pointer text-slate-400 hover:text-emerald-700">
                          <Calendar className="h-3.5 w-3.5" />
                          <input
                            type="date"
                            value={b.billDate}
                            onChange={(e) => updateBillField(b.id, 'billDate', e.target.value)}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </td>

                    {/* 3. Client Name (Clean Input) */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90">
                      <input
                        id={`bill-client-input-${b.id}`}
                        ref={(el) => {
                          if (b.id === newCreatedId && el) {
                            el.focus();
                          }
                        }}
                        autoFocus={b.id === newCreatedId}
                        type="text"
                        value={b.clientName}
                        onChange={(e) => updateBillField(b.id, 'clientName', e.target.value)}
                        placeholder="Client Name..."
                        className={`w-full bg-transparent border rounded px-1.5 py-1 text-xs font-bold text-slate-800 transition focus:outline-none ${
                          b.id === newCreatedId
                            ? 'border-emerald-600 bg-white ring-2 ring-emerald-500/20'
                            : 'border-transparent hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-500/20'
                        }`}
                      />
                    </td>

                    {/* 4. Leads Requirements (Multi-Tag Selector with Checkbox Popover) */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90 min-w-[210px]">
                      <div
                        data-req-trigger="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (openReqDropdownId === b.id) {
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

                            setOpenReqDropdownId(b.id);
                            setReqDropdownAnchor({
                              top: openUp ? rect.top - 6 : rect.bottom + 6,
                              left,
                              width,
                              openUp,
                            });
                          }
                        }}
                        className="min-h-[32px] p-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center gap-1 cursor-pointer transition select-none"
                      >
                        {Array.isArray(b.requirements) && b.requirements.length > 0 ? (
                          b.requirements.map((req) => (
                            <span
                              key={req}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 font-bold text-[9.5px] uppercase tracking-wider border border-purple-200/80 shadow-2xs"
                            >
                              <span>{req}</span>
                              <button
                                type="button"
                                onClick={(e) => removeRequirement(b.id, req, e)}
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

                    {/* 5. Bill Amount (₹) */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-slate-400 font-semibold">₹</span>
                        <input
                          type="number"
                          value={b.billAmount === 0 ? '' : b.billAmount}
                          onChange={(e) => updateBillField(b.id, 'billAmount', Number(e.target.value) || 0)}
                          placeholder="0"
                          className="w-20 text-right bg-transparent border border-transparent hover:border-slate-300 focus:border-emerald-600 focus:bg-white rounded px-1.5 py-1 text-xs font-bold text-slate-800 tabular-nums focus:outline-none"
                        />
                      </div>
                    </td>

                    {/* 6. GST Option */}
                    <td className="py-2 px-2 border-r border-slate-100/90">
                      <select
                        value={b.gstOption}
                        onChange={(e) => updateBillField(b.id, 'gstOption', e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-xs font-semibold text-slate-700 focus:outline-none focus:border-emerald-600 transition cursor-pointer"
                      >
                        <option value="With GST (+18%)">With GST (+18%)</option>
                        <option value="Without GST (0%)">Without GST (0%)</option>
                      </select>
                    </td>

                    {/* 7. GST Amount (₹) - Blue text */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90 text-right font-bold text-blue-600 tabular-nums text-xs">
                      <span className="text-blue-400 font-normal mr-0.5">₹</span>
                      {gstAmount.toLocaleString('en-IN')}
                    </td>

                    {/* 8. Total Bill Amount (₹) */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90 text-right font-bold text-slate-900 tabular-nums text-xs">
                      <span className="text-slate-400 font-normal mr-0.5">₹</span>
                      {totalBillAmount.toLocaleString('en-IN')}
                    </td>

                    {/* 9. Received Pay (₹) */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-slate-400 font-semibold">₹</span>
                        <input
                          type="number"
                          value={b.receivedPay === 0 ? '' : b.receivedPay}
                          onChange={(e) => updateBillField(b.id, 'receivedPay', Number(e.target.value) || 0)}
                          placeholder="0"
                          className="w-20 text-right bg-transparent border border-transparent hover:border-slate-300 focus:border-emerald-600 focus:bg-white rounded px-1.5 py-1 text-xs font-bold text-slate-800 tabular-nums focus:outline-none"
                        />
                      </div>
                    </td>

                    {/* 10. Outstanding (₹) - Bold Red text */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90 text-right font-black tabular-nums text-xs">
                      {outstanding > 0 ? (
                        <span className="text-red-600 font-black">
                          ₹{outstanding.toLocaleString('en-IN')}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-bold">₹0</span>
                      )}
                    </td>

                    {/* 11. Third Party (₹) */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-slate-400 font-semibold">₹</span>
                        <input
                          type="number"
                          value={b.thirdParty === 0 ? '' : b.thirdParty}
                          onChange={(e) => updateBillField(b.id, 'thirdParty', Number(e.target.value) || 0)}
                          placeholder="0"
                          className="w-16 text-right bg-transparent border border-transparent hover:border-slate-300 focus:border-emerald-600 focus:bg-white rounded px-1.5 py-1 text-xs font-bold text-slate-700 tabular-nums focus:outline-none"
                        />
                      </div>
                    </td>

                    {/* 12. Outsourcing Cost (₹) */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-slate-400 font-semibold">₹</span>
                        <input
                          type="number"
                          value={b.outsourcingCost === 0 ? '' : b.outsourcingCost}
                          onChange={(e) => updateBillField(b.id, 'outsourcingCost', Number(e.target.value) || 0)}
                          placeholder="0"
                          className="w-16 text-right bg-transparent border border-transparent hover:border-slate-300 focus:border-emerald-600 focus:bg-white rounded px-1.5 py-1 text-xs font-bold text-slate-700 tabular-nums focus:outline-none"
                        />
                      </div>
                    </td>

                    {/* 13. Client Profit (₹) - Bold Green text */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90 text-right font-black tabular-nums text-xs">
                      <span className="text-emerald-700 font-black">
                        ₹{clientProfit.toLocaleString('en-IN')}
                      </span>
                    </td>

                    {/* 14. Comments */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90">
                      <input
                        type="text"
                        value={b.comments}
                        onChange={(e) => updateBillField(b.id, 'comments', e.target.value)}
                        placeholder="Add comments..."
                        className="w-full bg-transparent border border-transparent hover:border-slate-300 focus:border-emerald-600 focus:bg-white rounded px-1.5 py-1 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none"
                      />
                    </td>

                    {/* 15. No. Of Days Follow Up */}
                    <td className="py-2 px-2 text-center border-r border-slate-100/90">
                      <div className="flex flex-col items-center justify-center">
                        <span className="font-bold text-purple-700 text-xs">
                          {b.followUpDays ?? 0}
                        </span>
                        <span className="text-[9.5px] font-semibold text-slate-400 uppercase">Days</span>
                      </div>
                    </td>

                    {/* 16. Location Info (Staff, LIVE, Address, Lat/Lon) */}
                    <td className="py-2 px-2.5 border-r border-slate-100/90">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="bg-[#0B1B3F] text-white text-[9px] font-black px-1.5 py-0.5 rounded tracking-wide uppercase">
                            {b.staff || 'Rajesh'}
                          </span>
                          <span className="bg-emerald-600 text-white text-[8.5px] font-bold px-1.5 py-0.5 rounded tracking-wide uppercase">
                            {b.liveStatus || 'LIVE'}
                          </span>
                        </div>
                        <div className="text-[11px] font-medium text-slate-700 leading-tight">
                          {b.locationAddress}
                        </div>
                        <div className="text-[9.5px] font-mono text-slate-400 leading-none">
                          {b.coordinates}
                        </div>
                      </div>
                    </td>

                    {/* 17. Actions (ACT) */}
                    <td className="py-2 px-2 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        {/* View Invoice Preview in New Tab */}
                        <button
                          type="button"
                          onClick={() => window.open(`/billing/invoice-preview?id=${encodeURIComponent(b.id)}`, '_blank')}
                          title="View Official Invoice Preview"
                          className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>

                        {/* Delete Row */}
                        <button
                          type="button"
                          onClick={() => handleDeleteBill(b.id)}
                          title="Delete Bill Row"
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>

        </table>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          FOOTER SUMMARY STATUS BAR (Realtime Analytics)
      ══════════════════════════════════════════════════════════════ */}
      <div className="bg-[#F8FAFC] border-t border-slate-200 px-4 py-2 flex flex-wrap items-center justify-between text-xs text-slate-600 shrink-0 gap-4">
        <div className="flex items-center gap-4 font-medium">
          <span>
            Total Records: <strong className="text-slate-900">{filteredBills.length}</strong>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span className="hidden sm:inline">
            Net Taxable: <strong className="text-slate-900">₹{totals.totalBill.toLocaleString('en-IN')}</strong>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span className="hidden sm:inline">
            GST Collected: <strong className="text-blue-600">₹{totals.totalGst.toLocaleString('en-IN')}</strong>
          </span>
        </div>

        <div className="flex items-center gap-5 ml-auto font-bold">
          <div>
            Total Billed:{' '}
            <span className="text-slate-900 font-extrabold">₹{totals.grandTotal.toLocaleString('en-IN')}</span>
          </div>
          <div>
            Received:{' '}
            <span className="text-slate-700">₹{totals.totalReceived.toLocaleString('en-IN')}</span>
          </div>
          <div>
            Outstanding:{' '}
            <span className="text-red-600 font-black">₹{totals.totalOutstanding.toLocaleString('en-IN')}</span>
          </div>
          <div className="bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 text-emerald-800">
            Total Profit:{' '}
            <span className="text-emerald-700 font-black">₹{totals.totalProfit.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Portal-Mounted Requirement Dropdown Popover (Never clipped by overflow) */}
      {openReqDropdownId && reqDropdownAnchor && (() => {
        const activeBill = bills.find((b) => b.id === openReqDropdownId);
        if (!activeBill) return null;
        const currentReqs = Array.isArray(activeBill.requirements) ? activeBill.requirements : [];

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
              <span className="text-[9px] font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded">Multi-Select</span>
            </div>
            <div className="max-h-56 overflow-y-auto py-1">
              {AVAILABLE_REQUIREMENTS.map((req) => {
                const isChecked = currentReqs.includes(req);
                return (
                  <button
                    key={req}
                    type="button"
                    onClick={() => toggleRequirement(activeBill.id, req)}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-purple-50/70 hover:text-purple-800 transition text-left cursor-pointer"
                  >
                    <span>{req}</span>
                    <div
                      className={`h-4 w-4 rounded flex items-center justify-center border transition ${
                        isChecked
                          ? 'bg-purple-600 border-purple-600 text-white'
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

import { useState } from 'react';
import { Download, Plus, Search, CheckCircle2, X } from 'lucide-react';
import { OWNERS, REQUIREMENTS, STATUSES } from '../../utils/constants';
import ThemeToggle from '../common/ThemeToggle';

export default function LeadFilters({
  filters,
  setFilters,
  onAddClient,
  onCommit,
  onExport,
  onClose,
  isCommitting,
}) {
  const set = (k) => (v) => setFilters((f) => ({ ...f, [k]: v }));

  // Inline digit entry state for Add Clients
  const [showAddCount, setShowAddCount] = useState(false);
  const [addCount, setAddCount] = useState('1');

  const handleConfirmAdd = () => {
    onAddClient(addCount);
    setShowAddCount(false);
    setAddCount('1');
  };

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-white border-b border-slate-100 text-xs font-medium flex-nowrap overflow-x-auto whitespace-nowrap scrollbar-none">
      
      {/* Top Left Close Icon Button (Icon Only without word CANCEL) */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          title="Exit full view and return to previous page"
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:border-rose-200 text-slate-500 hover:text-rose-600 transition shadow-2xs cursor-pointer shrink-0"
        >
          <X className="h-4 w-4 stroke-[2.2]" />
        </button>
      )}

      {/* ALL REQUIREMENTS (Decreased width with truncate) */}
      <div className="relative shrink-0 w-36">
        <select
          value={filters.requirement || ''}
          onChange={(e) => set('requirement')(e.target.value)}
          aria-label="All Requirements"
          className="w-full h-9 pl-2.5 pr-6 bg-slate-50/80 hover:bg-slate-50 border border-slate-200/90 rounded-[5px] text-slate-700 font-semibold uppercase tracking-wide text-[11px] truncate focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition cursor-pointer"
        >
          <option value="">ALL REQUIREMENTS</option>
          {REQUIREMENTS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* ALL STATUS (Decreased width with truncate) */}
      <div className="relative shrink-0 w-28">
        <select
          value={filters.status || ''}
          onChange={(e) => set('status')(e.target.value)}
          aria-label="All Status"
          className="w-full h-9 pl-2.5 pr-6 bg-slate-50/80 hover:bg-slate-50 border border-slate-200/90 rounded-[5px] text-slate-700 font-semibold uppercase tracking-wide text-[11px] truncate focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition cursor-pointer"
        >
          <option value="">ALL STATUS</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* SEARCH RECORDS */}
      <div className="relative min-w-[130px] max-w-[200px] flex-1">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
        <input
          type="text"
          value={filters.q || ''}
          onChange={(e) => set('q')(e.target.value)}
          placeholder="Search records..."
          className="w-full h-9 pl-8 pr-2.5 bg-slate-50/80 hover:bg-slate-50 border border-slate-200/90 rounded-[5px] text-slate-700 placeholder:text-slate-400 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition"
        />
      </div>

      {/* DATE PICKER */}
      <div className="relative shrink-0">
        <input
          type="date"
          value={filters.date || ''}
          onChange={(e) => set('date')(e.target.value)}
          aria-label="Filter by date"
          className="h-9 px-2.5 bg-slate-50/80 hover:bg-slate-50 border border-slate-200/90 rounded-[5px] text-slate-600 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition cursor-pointer"
        />
      </div>

      {/* ALL STAFF (Decreased width with truncate) */}
      <div className="relative shrink-0 w-28">
        <select
          value={filters.owner || ''}
          onChange={(e) => set('owner')(e.target.value)}
          aria-label="All Staff"
          className="w-full h-9 pl-2.5 pr-6 bg-slate-50/80 hover:bg-slate-50 border border-slate-200/90 rounded-[5px] text-slate-700 font-semibold uppercase tracking-wide text-[11px] truncate focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition cursor-pointer"
        >
          <option value="">ALL STAFF</option>
          {OWNERS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>

      {/* FOLLOW-UPS FILTER (Decreased width with truncate) */}
      <div className="relative shrink-0 w-32">
        <select
          value={filters.followUpFilter || ''}
          onChange={(e) => set('followUpFilter')(e.target.value)}
          aria-label="Follow-ups"
          className="w-full h-9 pl-2.5 pr-6 bg-slate-50/80 hover:bg-slate-50 border border-slate-200/90 rounded-[5px] text-slate-600 text-xs truncate focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition cursor-pointer"
        >
          <option value="">Follow-ups...</option>
          <option value="today">Due Today</option>
          <option value="overdue">Overdue</option>
          <option value="upcoming">Next 7 Days</option>
          <option value="none">No Follow-up Scheduled</option>
        </select>
      </div>

      {/* RIGHT-ALIGNED ACTIONS: Download Icon (moved here) + ADD CLIENTS + COMMIT */}
      <div className="flex items-center gap-2 ml-auto shrink-0 pl-2">
        
        {/* EXPORT / DOWNLOAD ICON BUTTON (Moved to left near add clients) */}
        <button
          type="button"
          onClick={onExport}
          title="Export Leads to CSV"
          className="h-9 w-9 flex items-center justify-center rounded-lg border border-purple-200/80 bg-purple-50 text-purple-600 hover:bg-purple-100 transition shrink-0 cursor-pointer shadow-2xs"
        >
          <Download className="h-4 w-4" />
        </button>

        {/* ADD CLIENTS (Inline number input when clicked) */}
        {showAddCount ? (
          <div className="inline-flex items-center gap-1.5 animate-dropdown">
            <input
              type="number"
              min="1"
              max="50"
              autoFocus
              value={addCount}
              onChange={(e) => setAddCount(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleConfirmAdd();
                if (e.key === 'Escape') {
                  setShowAddCount(false);
                  setAddCount('1');
                }
              }}
              onBlur={() => {
                setTimeout(() => {
                  setShowAddCount(false);
                  setAddCount('1');
                }, 180);
              }}
              className="w-14 h-9 text-sm font-black text-center text-[#007A3D] border-2 border-[#007A3D] rounded-lg outline-none bg-white shadow-2xs"
              placeholder="1"
            />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleConfirmAdd}
              className="h-9 px-3 rounded-lg bg-[#007A3D] hover:bg-[#006633] text-white text-xs font-black tracking-wider uppercase flex items-center gap-1 transition shadow-2xs cursor-pointer"
            >
              + CREATE
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setShowAddCount(false);
                setAddCount('1');
              }}
              className="h-9 w-9 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-slate-700 flex items-center justify-center transition shadow-2xs cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddCount(true)}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 text-slate-700 hover:text-emerald-700 hover:border-emerald-500 hover:bg-emerald-50/40 text-xs font-bold tracking-wide uppercase transition shadow-2xs whitespace-nowrap cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
            ADD CLIENTS
          </button>
        )}

        {/* COMMIT BUTTON (Added left and right padding: px-7) */}
        <ThemeToggle compact className="h-9" />
        <button
          type="button"
          onClick={onCommit}
          disabled={isCommitting}
          className="h-9 px-7 inline-flex items-center gap-1.5 rounded-lg bg-[#007A3D] hover:bg-[#006633] text-white text-xs font-black tracking-wider uppercase transition shadow-2xs hover:shadow active:scale-95 disabled:opacity-50 whitespace-nowrap cursor-pointer shrink-0"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {isCommitting ? 'SAVING...' : 'COMMIT'}
        </button>
      </div>

    </div>
  );
}

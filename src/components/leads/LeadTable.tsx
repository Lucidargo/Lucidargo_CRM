import { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  MapPin, MessageCircle, Trash2, User, Clock, Plus, ChevronDown, Check
} from 'lucide-react';
import { formatDateDMY, formatDateTime, getDaysDiff, formatINR } from '../../utils/helpers';
import { STATUSES, REQUIREMENTS } from '../../utils/constants';

export interface LeadTableProps {
  leads: any[];
  onOpen?: (lead: any) => void;
  onUpdateLead?: (id: any, data: any) => void;
  onDeleteLead?: (lead: any) => void;
  onAddClient?: (count?: number) => void;
  onClose?: () => void;
  newCreatedId?: any;
  selected?: any[];
  setSelected?: any;
}

export default function LeadTable({
  leads,
  onOpen,
  onUpdateLead,
  onDeleteLead,
  onAddClient,
  onClose,
  newCreatedId,
}: LeadTableProps) {
  const tableContainerRef = useRef(null);
  const focusedNewIdRef = useRef(null);
  const [openReqDropdownId, setOpenReqDropdownId] = useState(null);
  const [reqDropdownAnchor, setReqDropdownAnchor] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (newCreatedId && newCreatedId !== focusedNewIdRef.current) {
      focusedNewIdRef.current = newCreatedId;
      setTimeout(() => {
        if (tableContainerRef.current) {
          tableContainerRef.current.scrollTop = tableContainerRef.current.scrollHeight;
        }
        const el = document.getElementById(`lead-client-input-${newCreatedId}`);
        if (el) {
          el.focus();
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 60);
    }
  }, [newCreatedId]);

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
  // Instant direct cell update & auto-store
  const handleCellUpdate = async (leadId, field, value) => {
    let finalVal = value;
    if (field === 'value') {
      finalVal = Number(value) || 0;
    } else if (field === 'followUp') {
      finalVal = value ? new Date(value).toISOString() : undefined;
    }

    if (onUpdateLead) {
      await onUpdateLead(leadId, {
        [field]: finalVal,
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Won':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Follow Up':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Proposal Shared':
      case 'Proposal':
        return 'bg-purple-50 text-purple-800 border-purple-200';
      case 'Got Mail Approval':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200';
      case 'Lost':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'Qualified':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      default:
        return 'bg-blue-50 text-blue-800 border-blue-200';
    }
  };

  const getLeadRequirements = (req) => {
    if (Array.isArray(req)) return req;
    if (!req) return ['Website Development'];
    if (typeof req === 'string') {
      if (req.includes(',')) return req.split(',').map((s) => s.trim()).filter(Boolean);
      return [req];
    }
    return ['Website Development'];
  };

  const toggleLeadRequirement = (leadId, currentReq, reqToToggle) => {
    const list = getLeadRequirements(currentReq);
    const exists = list.includes(reqToToggle);
    const updated = exists
      ? list.filter((r) => r !== reqToToggle)
      : [...list, reqToToggle];
    handleCellUpdate(leadId, 'requirement', updated.length > 0 ? updated : ['Website Development']);
  };

  const removeLeadRequirement = (leadId, currentReq, reqToRemove, e) => {
    e.stopPropagation();
    const list = getLeadRequirements(currentReq);
    const updated = list.filter((r) => r !== reqToRemove);
    handleCellUpdate(leadId, 'requirement', updated.length > 0 ? updated : ['Website Development']);
  };

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-white overflow-hidden">
      {/* Scrollable table container - all records scroll smoothly inside */}
      <div ref={tableContainerRef} className="flex-1 min-h-0 overflow-auto w-full">
        <table className="w-full text-left border-collapse text-xs">
          {/* Header Row is sticky at top */}
          <thead className="sticky top-0 z-10">
            <tr className="bg-[#007A3D] text-white uppercase tracking-wider text-[11px] font-bold select-none whitespace-nowrap shadow-sm">
              <th className="py-3 px-3 text-center w-10 border-r border-emerald-600/40">#</th>
              <th className="py-3 px-3 border-r border-emerald-600/40">Date</th>
              <th className="py-3 px-3.5 border-r border-emerald-600/40 min-w-[190px]">Client Name / Tracking</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[145px]">Phone Number</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[155px]">Contact Person Name</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[220px]">Requirement</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[115px] text-right">Amount (₹)</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[145px]">Lead Status</th>
              <th className="py-3 px-3.5 border-r border-emerald-600/40 min-w-[190px]">Comments</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[140px] text-center">Next Follow Up Date</th>
              <th className="py-3 px-3 border-r border-emerald-600/40 min-w-[110px] text-center">No. Of Days Follow Up</th>
              <th className="py-3 px-3.5 border-r border-emerald-600/40 min-w-[190px]">Location</th>
              <th className="py-3 px-3 text-center min-w-[70px]">
                <div className="flex items-center justify-center gap-1.5">
                  <span>ACTIONS</span>
                  {onClose && (
                    <button
                      type="button"
                      onClick={onClose}
                      title="Close full view / Back"
                      className="ml-1 p-0.5 rounded bg-emerald-800/80 hover:bg-rose-600 text-white transition text-[10px] px-1 font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={13} className="py-16 text-center bg-white">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto text-center">
                    <div className="w-14 h-14 rounded-full border border-dashed border-slate-300 flex items-center justify-center text-slate-300 mb-3">
                      <User className="h-6 w-6 stroke-[1.5]" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase">NO LEADS FOUND</h3>
                    <p className="text-xs text-slate-400 mt-1 mb-5">Your lead list is currently empty. Start by adding a new client.</p>
                    <button
                      type="button"
                      onClick={() => onAddClient?.(1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#007A3D] hover:bg-[#006633] text-white text-xs font-bold rounded-lg shadow-sm transition"
                    >
                      <Plus className="h-4 w-4" /> ADD NEW CLIENT
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              leads.map((lead, idx) => {
                const rowNum = idx + 1;
                const createdTimeInfo = formatDateTime(lead.createdAt);
                const daysDiff = getDaysDiff(lead.followUp);
                const isNewlyCreated = lead.id === newCreatedId;

                return (
                  <tr
                    key={lead.id}
                    className="hover:bg-slate-50/70 transition-colors group text-slate-700"
                  >
                    {/* # Index */}
                    <td className="py-2.5 px-3 text-center font-bold text-slate-400 border-r border-slate-100/80 select-none">
                      {rowNum}
                    </td>

                    {/* Date */}
                    <td className="py-2.5 px-3 border-r border-slate-100/80 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">{formatDateDMY(lead.createdAt)}</div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Clock className="h-2.5 w-2.5" />
                        {createdTimeInfo.timeStr || '12:00 PM'}
                      </div>
                    </td>

                    {/* Client Name / Tracking (Single Clean Client Name Input) */}
                    <td className="py-2.5 px-3.5 border-r border-slate-100/80">
                      <input
                        id={`lead-client-input-${lead.id}`}
                        type="text"
                        defaultValue={lead.name}
                        key={`${lead.id}-name-${lead.name}`}
                        onBlur={(e) => {
                          if (e.target.value !== lead.name) {
                            handleCellUpdate(lead.id, 'name', e.target.value);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') (e.target as any).blur();
                        }}
                        placeholder="Client Name..."
                        className="w-full font-bold text-slate-800 text-[13px] bg-transparent hover:bg-slate-100/70 focus:bg-white border border-transparent hover:border-slate-200 focus:border-emerald-500 rounded px-1.5 py-1 transition outline-none"
                      />
                    </td>

                    {/* Phone Number (Direct Live Inline Input + WhatsApp button) */}
                    <td className="py-2.5 px-3 border-r border-slate-100/80 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          defaultValue={lead.phone}
                          key={`${lead.id}-phone-${lead.phone}`}
                          onBlur={(e) => {
                            if (e.target.value !== lead.phone) {
                              handleCellUpdate(lead.id, 'phone', e.target.value);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') (e.target as any).blur();
                          }}
                          placeholder="Phone No..."
                          className="w-24 font-medium text-slate-800 bg-transparent hover:bg-slate-100/70 focus:bg-white border border-transparent hover:border-slate-200 focus:border-emerald-500 rounded px-1.5 py-1 transition outline-none text-xs"
                        />
                        {lead.phone && (
                          <a
                            href={`https://wa.me/91${lead.phone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-emerald-600 hover:text-emerald-700 p-1 rounded hover:bg-emerald-50 transition shrink-0"
                            title="Chat on WhatsApp"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </td>

                    {/* Contact Person Name (Direct Live Inline Input) */}
                    <td className="py-2.5 px-3 border-r border-slate-100/80">
                      <input
                        type="text"
                        defaultValue={lead.contactPerson || lead.name}
                        key={`${lead.id}-cp-${lead.contactPerson}`}
                        onBlur={(e) => {
                          if (e.target.value !== (lead.contactPerson || lead.name)) {
                            handleCellUpdate(lead.id, 'contactPerson', e.target.value);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') (e.target as any).blur();
                        }}
                        placeholder="Contact Person..."
                        className="w-full font-medium text-slate-700 bg-transparent hover:bg-slate-100/70 focus:bg-white border border-transparent hover:border-slate-200 focus:border-emerald-500 rounded px-1.5 py-1 transition outline-none text-xs"
                      />
                    </td>

                    {/* Requirement (Multi-Select Tags with Dropdown Checkbox Popover) */}
                    <td className="py-2 px-2.5 border-r border-slate-100/80 min-w-[220px]">
                      <div
                        data-req-trigger="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (openReqDropdownId === lead.id) {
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

                            setOpenReqDropdownId(lead.id);
                            setReqDropdownAnchor({
                              top: openUp ? rect.top - 6 : rect.bottom + 6,
                              left,
                              width,
                              openUp,
                            });
                          }
                        }}
                        className="min-h-[32px] p-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center gap-1 cursor-pointer transition select-none"
                        title="Click to select multiple requirements"
                      >
                        {getLeadRequirements(lead.requirement).map((r) => (
                          <span
                            key={r}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px] border border-blue-200/80 shadow-2xs whitespace-nowrap"
                          >
                            <span>{r}</span>
                            <button
                              type="button"
                              onClick={(e) => removeLeadRequirement(lead.id, lead.requirement, r, e)}
                              className="hover:text-rose-600 rounded-full transition ml-0.5 text-[11px] leading-none"
                              title="Remove requirement"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                        <ChevronDown className="h-3 w-3 text-slate-400 ml-auto shrink-0" />
                      </div>
                    </td>

                    {/* Amount (₹) (Direct Live Inline Input) */}
                    <td className="py-2.5 px-3 border-r border-slate-100/80 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-0.5">
                        <span className="text-slate-400 font-medium text-xs">₹</span>
                        <input
                          type="number"
                          defaultValue={lead.value ?? 0}
                          key={`${lead.id}-val-${lead.value}`}
                          onBlur={(e) => {
                            const val = Number(e.target.value) || 0;
                            if (val !== lead.value) {
                              handleCellUpdate(lead.id, 'value', val);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') (e.target as any).blur();
                          }}
                          className="w-20 text-right font-bold text-slate-900 bg-transparent hover:bg-slate-100/70 focus:bg-white border border-transparent hover:border-slate-200 focus:border-emerald-500 rounded px-1 py-1 transition outline-none text-xs tabular-nums"
                        />
                      </div>
                    </td>

                    {/* Lead Status (Immediate Dropdown Trigger & Auto-Store) */}
                    <td className="py-2.5 px-3 border-r border-slate-100/80">
                      <select
                        value={lead.status || 'Follow Up'}
                        onChange={(e) => handleCellUpdate(lead.id, 'status', e.target.value)}
                        className={`w-full border rounded-full py-0.5 px-2.5 text-[11px] font-bold cursor-pointer outline-none focus:ring-2 focus:ring-emerald-400/40 transition ${getStatusBadgeStyle(
                          lead.status
                        )}`}
                        title="Click to change status"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-white text-slate-800 font-medium py-1">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Comments (Direct Live Inline Input) */}
                    <td className="py-2.5 px-3.5 border-r border-slate-100/80 max-w-[200px]">
                      <input
                        type="text"
                        defaultValue={lead.comments || ''}
                        key={`${lead.id}-comm-${lead.comments}`}
                        onBlur={(e) => {
                          if (e.target.value !== (lead.comments || '')) {
                            handleCellUpdate(lead.id, 'comments', e.target.value);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') (e.target as any).blur();
                        }}
                        placeholder="Internal Remarks..."
                        className="w-full text-slate-600 text-[11px] bg-transparent hover:bg-slate-100/70 focus:bg-white border border-transparent hover:border-slate-200 focus:border-emerald-500 rounded px-1.5 py-1 transition outline-none truncate"
                      />
                    </td>

                    {/* Next Follow Up Date (Immediate Date Picker & Auto-Store) */}
                    <td className="py-2.5 px-3 border-r border-slate-100/80 text-center whitespace-nowrap">
                      <input
                        type="date"
                        defaultValue={lead.followUp ? lead.followUp.slice(0, 10) : ''}
                        key={`${lead.id}-fu-${lead.followUp}`}
                        onChange={(e) => handleCellUpdate(lead.id, 'followUp', e.target.value)}
                        className="font-semibold text-slate-800 bg-transparent hover:bg-slate-100/70 focus:bg-white border border-transparent hover:border-slate-200 focus:border-emerald-500 rounded px-1 py-0.5 text-xs cursor-pointer outline-none transition"
                        title="Click to change follow up date"
                      />
                    </td>

                    {/* No. Of Days Follow Up (Auto Calculated dynamically) */}
                    <td className="py-2.5 px-3 border-r border-slate-100/80 text-center whitespace-nowrap">
                      <div className="inline-flex flex-col items-center">
                        <span
                          className={`font-black text-sm tabular-nums leading-none ${
                            daysDiff < 0
                              ? 'text-rose-600'
                              : daysDiff === 0
                              ? 'text-amber-600'
                              : 'text-emerald-700'
                          }`}
                        >
                          {Math.abs(daysDiff)}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
                          {daysDiff < 0 ? 'Days Ago' : daysDiff === 0 ? 'Today' : 'Days'}
                        </span>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="py-2.5 px-3.5 border-r border-slate-100/80 max-w-[200px]">
                      <div className="flex items-start gap-1">
                        <MapPin className="h-3 w-3 text-rose-500 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 truncate text-[11px]">
                            {lead.location?.address || 'Allinagaram, Theni, Theni'}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono truncate">
                            Lat: {lead.location?.lat ?? '10.016312'}, Lon: {lead.location?.lon ?? '77.485899'}
                          </p>
                          <span className="inline-block mt-0.5 text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200/60 rounded px-1 font-semibold">
                            Captured Live
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* ACTIONS (Eye removed, only Delete remains) */}
                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                        {onDeleteLead && (
                          <button
                            type="button"
                            onClick={() => onDeleteLead(lead)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Delete Lead"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Counter */}
      <div className="shrink-0 flex items-center justify-between px-4 py-2 border-t border-slate-100 text-xs text-slate-500 bg-white">
        <span className="font-medium text-slate-600">
          Total {leads.length} leads
        </span>
      </div>

      {/* Portal-Mounted Requirement Dropdown Popover (Never clipped by overflow) */}
      {openReqDropdownId && reqDropdownAnchor && (() => {
        const activeLead = leads.find((l) => l.id === openReqDropdownId);
        if (!activeLead) return null;
        const currentReqs = getLeadRequirements(activeLead.requirement);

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
              <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">Multi-Select</span>
            </div>
            <div className="max-h-56 overflow-y-auto py-1">
              {REQUIREMENTS.map((r) => {
                const isChecked = currentReqs.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => toggleLeadRequirement(activeLead.id, activeLead.requirement, r)}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold transition text-left cursor-pointer ${
                      isChecked
                        ? 'bg-blue-50 text-blue-700 font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{r}</span>
                    <div
                      className={`h-4 w-4 rounded flex items-center justify-center border transition ${
                        isChecked
                          ? 'bg-blue-600 border-blue-600 text-white'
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

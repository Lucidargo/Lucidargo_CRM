import { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Search, Edit3, Eye, Download, Trash2, Plus,
  Building2, Calendar, FileText, X, Printer, ExternalLink, CheckCircle2, Phone, CreditCard
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   Format Invoice Number Helper (LA-2026-001)
───────────────────────────────────────────────────────────── */
export const formatInvoiceNumber = (num: any) => {
  if (!num) return 'LA-2026-001';
  const str = String(num).trim().replace(/^#/, '');
  if (/^LA-\d{4}-\d+$/.test(str)) return str;
  const trailing = str.match(/(?:^|-)(\d+)$/);
  const digits = trailing ? trailing[1] : str.replace(/\D/g, '');
  const padNum = digits ? digits.slice(-3).padStart(3, '0') : '001';
  return `LA-2026-${padNum}`;
};

export default function ViewInvoice() {
  const navigate = useNavigate();

  // Load saved invoices from localStorage (no deprecated sample data fallback)
  const [invoices, setInvoices] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem('crm_billing_invoices_v1');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [printingInvoice, setPrintingInvoice] = useState<any | null>(null);

  // Synchronized Company & Bank settings from Settings Hub
  const [bankSettings, setBankSettings] = useState<any>(() => {
    try {
      const stored = localStorage.getItem('leadflow_bank_settings_v1');
      if (stored) return JSON.parse(stored);
    } catch {}
    return {
      accountHolder: 'Mr. RAJESH D',
      bankName: 'State Bank of India (SBI)',
      branch: 'Palanichettipatti (Code: 13834)',
      accountNumber: '35168190738',
      ifscCode: 'SBIN0013834',
      gpayNumber: '8220025350',
      gstin: '33AAECR8890M1Z2',
    };
  });

  const [companyProfile, setCompanyProfile] = useState<any>(() => {
    try {
      const stored = localStorage.getItem('leadflow_company_profile_v1');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (!/lucidrun|ravnex/i.test(parsed.companyName || '')) return parsed;
      }
    } catch {}
    return {
      companyName: 'LUCIDARGO TECHNOLOGIES PRIVATE LIMITED',
      tradeName: 'Lucidargo',
      website: 'lucidargo.com',
      address: 'K.S. Complex, Suppan Street, Allinagaram, Theni - 625531, Tamil Nadu',
      gstin: '33AAECR8890M1Z2',
      email: 'accounts@lucidargo.com',
      showGstin: true,
    };
  });

  const isGstActive = companyProfile.showGstin !== false;

  // Listen to cross-tab / storage updates
  useEffect(() => {
    const handleSync = () => {
      try {
        const b = localStorage.getItem('leadflow_bank_settings_v1');
        if (b) setBankSettings(JSON.parse(b));
        const c = localStorage.getItem('leadflow_company_profile_v1');
        if (c) setCompanyProfile(JSON.parse(c));
      } catch {}
    };
    window.addEventListener('storage', handleSync);
    return () => window.removeEventListener('storage', handleSync);
  }, []);


  // Save changes to localStorage
  const saveInvoices = (updated: any[]) => {
    setInvoices(updated);
    try {
      localStorage.setItem('crm_billing_invoices_v1', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Filtered List
  const filteredInvoices = useMemo(() => {
    if (!searchQuery.trim()) return invoices;
    const q = searchQuery.toLowerCase();
    return invoices.filter(
      (inv) =>
        (inv.clientName && inv.clientName.toLowerCase().includes(q)) ||
        (inv.invoiceNumber && String(inv.invoiceNumber).toLowerCase().includes(q)) ||
        formatInvoiceNumber(inv.invoiceNumber || inv.id).toLowerCase().includes(q)
    );
  }, [invoices, searchQuery]);

  // Actions
  const handleEdit = (inv: any, e?: React.MouseEvent) => {
    e?.stopPropagation();
    navigate(`/billing/build-invoice?edit=${inv.id || inv.invoiceNumber}`);
  };

  const handleDelete = (id: any, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (window.confirm('Are you sure you want to delete this invoice record?')) {
      const updated = invoices.filter((inv) => String(inv.id || inv.invoiceNumber) !== String(id));
      saveInvoices(updated);
      if (selectedInvoice && String(selectedInvoice.id || selectedInvoice.invoiceNumber) === String(id)) {
        setSelectedInvoice(null);
      }
      toast.success('Invoice deleted successfully');
    }
  };

  // Open Preview Drawer
  const handleOpenPreview = (inv: any, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedInvoice(inv);
  };

  // Direct browser printout on the same page (no new tab)
  const handlePrint = (inv: any, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setPrintingInvoice(inv);
    setTimeout(() => {
      window.print();
    }, 80);
  };

  useEffect(() => {
    const onAfterPrint = () => setPrintingInvoice(null);
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  return (
    <div className="space-y-6 font-sans select-none w-full">

      {/* ══════════════════════════════════════════════════════════
          TOP HEADER: INVOICE REPOSITORY (Flexible full-width)
      ══════════════════════════════════════════════════════════ */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E1B4B] tracking-tight">
            Invoice Repository
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
            Manage, inspect and print historical Lucidargo tax invoices
          </p>
        </div>

        {/* Right: Search Input + Build New Invoice Button */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Client or Invoice #"
              className="h-10 pl-9 pr-3 text-xs bg-white border border-[#EAEEF6] rounded-xl outline-none w-56 sm:w-64 focus:border-[#6D28D9] transition shadow-2xs font-medium text-slate-700 placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ×
              </button>
            )}
          </div>

          <Link
            to="/billing/build-invoice"
            className="inline-flex items-center gap-1.5 h-10 px-4 bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:opacity-95 text-white text-xs font-bold rounded-[5px] shadow-md shadow-violet-500/20 transition active:scale-95 cursor-pointer shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Build Invoice</span>
          </Link>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          INVOICE TABLE (Clicking row opens right sidebar preview)
      ══════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-[5px] border border-[#EAEEF6] shadow-card overflow-hidden w-full">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            
            <thead>
              <tr className="bg-gradient-to-r from-[#1E1B4B] to-[#4F46E5] text-white text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-4 text-center w-14">#</th>
                <th className="py-3 px-4 w-32">DATE</th>
                <th className="py-3 px-4 w-44">INVOICE NO</th>
                <th className="py-3 px-4">CLIENT NAME</th>
                <th className="py-3 px-4 w-44">GRAND TOTAL</th>
                <th className="py-3 px-4 text-center w-52">ACTIONS</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {filteredInvoices.map((inv, index) => (
                <tr
                  key={inv.id || inv.invoiceNumber}
                  onClick={() => handleOpenPreview(inv)}
                  className="hover:bg-blue-50/50 cursor-pointer transition group"
                  title="Click to view invoice details preview in right sidebar"
                >
                  {/* # */}
                  <td className="py-3.5 px-4 text-center text-slate-400 font-semibold text-[11px] font-sans">
                    {index + 1}
                  </td>

                  {/* DATE */}
                  <td className="py-3.5 px-4 text-slate-700 font-medium font-sans">
                    {inv.date}
                  </td>

                  {/* INVOICE NO (#LCG-2026-001) */}
                  <td className="py-3.5 px-4 font-extrabold text-[#4F46E5] group-hover:text-[#6D28D9] tracking-tight font-sans text-xs">
                    {formatInvoiceNumber(inv.invoiceNumber || inv.id)}
                  </td>

                  {/* CLIENT NAME */}
                  <td className="py-3.5 px-4 font-bold text-[#1E1B4B] font-sans">
                    {inv.clientName}
                  </td>

                  {/* GRAND TOTAL in Logo Brand Violet */}
                  <td className="py-3.5 px-4 font-black text-[#6D28D9] font-sans tabular-nums text-sm tracking-tight">
                    {inv.grandTotalFormatted || `Rs. ${Number(inv.grandTotal || 0).toLocaleString('en-IN')}`}
                  </td>

                  {/* 4 COLORED ACTION BUTTONS */}
                  <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1.5">
                      
                      {/* 1. Edit Button */}
                      <button
                        type="button"
                        onClick={(e) => handleEdit(inv, e)}
                        className="w-8 h-8 rounded-[5px] bg-[#4F46E5] hover:bg-[#4338CA] text-white flex items-center justify-center transition shadow-2xs cursor-pointer active:scale-95"
                        title="Edit Invoice"
                      >
                        <Edit3 className="h-3.5 w-3.5 stroke-[2]" />
                      </button>

                      {/* 2. View in Right Sidebar */}
                      <button
                        type="button"
                        onClick={(e) => handleOpenPreview(inv, e)}
                        className="w-8 h-8 rounded-[5px] bg-[#6D28D9] hover:bg-[#5B21B6] text-white flex items-center justify-center transition shadow-2xs cursor-pointer active:scale-95"
                        title="View Preview in Right Sidebar"
                      >
                        <Eye className="h-3.5 w-3.5 stroke-[2]" />
                      </button>

                      {/* 3. Print / Printout Page */}
                      <button
                        type="button"
                        onClick={(e) => handlePrint(inv, e)}
                        className="w-8 h-8 rounded-[5px] bg-[#1E1B4B] hover:bg-black text-white flex items-center justify-center transition shadow-2xs cursor-pointer active:scale-95"
                        title="Print / Save PDF in Printout Page"
                      >
                        <Printer className="h-3.5 w-3.5 stroke-[2]" />
                      </button>

                      {/* 4. Crimson Red Delete Button */}
                      <button
                        type="button"
                        onClick={(e) => handleDelete(inv.id || inv.invoiceNumber, e)}
                        className="w-8 h-8 rounded-[5px] bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center transition shadow-2xs cursor-pointer active:scale-95"
                        title="Delete Invoice"
                      >
                        <Trash2 className="h-3.5 w-3.5 stroke-[2]" />
                      </button>

                    </div>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

          {filteredInvoices.length === 0 && (
            <div className="py-14 text-center space-y-3">
              <div className="w-11 h-11 rounded-[5px] bg-[#F5F3FF] text-[#7B3DFF] flex items-center justify-center mx-auto">
                <FileText className="h-5 w-5" />
              </div>
              <p className="text-slate-600 text-xs font-bold">
                {invoices.length === 0
                  ? 'No invoices created yet.'
                  : 'No historical invoices match your search query.'}
              </p>
              {invoices.length === 0 && (
                <Link
                  to="/billing/build-invoice"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white text-xs font-bold rounded-[5px] shadow-sm"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Build First Invoice</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          RIGHT-SIDE INVOICE PREVIEW DRAWER (Slide-over with Print)
      ══════════════════════════════════════════════════════════ */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 overflow-hidden font-sans">
          {/* Backdrop with smooth blur */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs animate-backdrop-fade transition-opacity duration-300"
            onClick={() => setSelectedInvoice(null)}
          />

          {/* Right Sliding Drawer with Buttery Right-to-Left Animation */}
          <aside className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10 z-50">
            <div className="w-screen max-w-xl sm:max-w-2xl bg-white shadow-2xl flex flex-col border-l border-slate-200 animate-drawer-slide-in overflow-hidden">
              
              {/* Drawer Top Header */}
              <div className="px-6 py-4 bg-gradient-to-r from-[#1E1B4B] via-[#4F46E5] to-[#6D28D9] text-white flex items-center justify-between shrink-0 shadow-md">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-[5px] bg-white p-1.5 flex items-center justify-center shadow-xs">
                    <img src="/Logo.png" alt="Lucidargo" className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black tracking-wide text-white uppercase">
                        {formatInvoiceNumber(selectedInvoice.invoiceNumber || selectedInvoice.id)}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                        {selectedInvoice.status || 'PAID'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Date: {selectedInvoice.date || '19/10/2026'} &nbsp;•&nbsp; {selectedInvoice.billingMode || 'WITH GST (18%)'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Top Printout Page Button */}
                  <button
                    type="button"
                    onClick={() => handlePrint(selectedInvoice)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0752F3] hover:bg-blue-600 text-white text-xs font-bold rounded-[5px] shadow-sm transition active:scale-95 cursor-pointer"
                    title="Open Printout Page"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>PRINT</span>
                  </button>

                  {/* Close X */}
                  <button
                    type="button"
                    onClick={() => setSelectedInvoice(null)}
                    className="p-1.5 rounded-[5px] text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
                    aria-label="Close Preview"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Drawer Scrollable Body: Lucidargo A4 Invoice Style Preview */}
              <div className="flex-1 overflow-y-auto bg-[#e4daf8]/40 p-4 sm:p-6">
                <div className="bg-white border border-[#EAEEF6] rounded-[5px] shadow-md overflow-hidden relative">
                  {/* Top Gradient Strip */}
                  <div style={{ height: '8px', background: 'linear-gradient(90deg, #2E0FB8, #7B3DFF 55%, #B57BFF)' }} />

                  {/* Header */}
                  <div className="flex items-stretch justify-between pt-5">
                    <div className="relative pl-5 py-1">
                      <div className="absolute left-0 top-0 bottom-0 w-2 bg-[#7B3DFF]" />
                      <h2 className="text-3xl font-extrabold tracking-tight text-[#14102a] leading-none">INVOICE</h2>
                      <div className="text-xs mt-2 space-y-0.5 text-[#5f587a]">
                        <div>No &nbsp;&nbsp;: <span className="font-bold text-[#14102a]">{formatInvoiceNumber(selectedInvoice.invoiceNumber || selectedInvoice.id)}</span></div>
                        <div>Date : <span className="font-bold text-[#14102a]">{selectedInvoice.date || '09/12/2026'}{selectedInvoice.time ? ` · ${selectedInvoice.time}` : ''}</span></div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-[#F5F3FF] to-[#eeeef2] px-5 py-2.5 flex items-center justify-end gap-4">
                      <div className="text-2xl font-black text-[#14102a] leading-none tracking-wide uppercase">
                        LUCID<span className="text-[#7B3DFF]">ARGO</span>
                      </div>
                      <div className="w-20 h-20 rounded-full bg-white border-2 border-[#7B3DFF]/30 shadow-2xs flex items-center justify-center p-1.5 shrink-0">
                        <img src="/Logo.png" alt="Lucidargo" className="w-full h-full object-contain" />
                      </div>
                    </div>
                  </div>

                  {/* Grey Bill To + Payment Method Band */}
                  <div className="relative mt-5 bg-[#eeeef2] px-5 py-4 flex flex-col sm:flex-row justify-between gap-4 text-xs">
                    <div className="hidden sm:block absolute right-0 top-3 h-14 w-2 bg-[#7B3DFF]" />
                    <div className="space-y-1">
                      <div className="font-extrabold text-[#14102a] mb-1">Bill To</div>
                      <div className="text-[#14102a] font-bold">{selectedInvoice.clientName || 'Client name'}</div>
                      <div className="text-[#5f587a]">{selectedInvoice.clientPhone || '+91 00000 00000'}</div>
                      {selectedInvoice.clientEmail && selectedInvoice.clientEmail.trim() !== 'client@example.com' && (
                        <div className="text-[#5f587a]">{selectedInvoice.clientEmail}</div>
                      )}
                      <div className="text-[#5f587a] max-w-[240px]">{selectedInvoice.address || 'Client address'}</div>
                    </div>

                    <div className="sm:text-right text-[11.5px] leading-relaxed text-[#14102a] sm:pr-3">
                      <div className="font-extrabold mb-1">Payment Method</div>
                      <div>{bankSettings.bankName || 'Bank Transfer (SBI)'}</div>
                      <div className="font-bold">{(bankSettings.accountHolder || 'RAJESH D').replace(/^Mr\.\s*/i, '')}</div>
                      <div>A/C {bankSettings.accountNumber || '35168190738'}</div>
                      <div>IFSC {bankSettings.ifscCode || 'SBIN0013834'}</div>
                      <div className="mt-1 font-bold">GPay: {bankSettings.gpayNumber || '8220025350'}</div>
                    </div>
                  </div>

                  {/* Striped Items Table */}
                  <div className="px-5 pt-4">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="text-[#7B3DFF] font-extrabold">
                          <th className="py-2 px-2 w-8">No</th>
                          <th className="py-2 px-2">Item Description</th>
                          <th className="py-2 px-2 text-right w-28">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(Array.isArray(selectedInvoice.items) && selectedInvoice.items.length > 0
                          ? selectedInvoice.items
                          : [{ id: 1, description: 'Website & Digital Solutions', price: selectedInvoice.grandTotal || 0 }]
                        ).map((it: any, i: number) => {
                          const price = Number(it.total ?? it.price) || 0;
                          return (
                            <tr key={it.id || i} className={i % 2 === 0 ? 'bg-[#eeeef2]' : 'bg-white'}>
                              <td className="py-2 px-2 font-semibold text-[#14102a]">{i + 1}</td>
                              <td className="py-2 px-2 font-semibold text-[#14102a]">{it.description}</td>
                              <td className="py-2 px-2 text-right font-bold tabular-nums">
                                ₹{price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals */}
                  <div className="px-5 pt-3 pb-4 flex justify-end">
                    <div className="w-60 border-t-2 border-[#8b87a0] pt-2 space-y-1 text-xs">
                      <div className="flex justify-between text-[#5f587a]">
                        <span>Subtotal</span>
                        <span className="font-bold text-[#14102a] tabular-nums">
                          ₹{Number(selectedInvoice.subtotal || selectedInvoice.grandTotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      {((selectedInvoice.taxPct !== undefined ? Number(selectedInvoice.taxPct) : (isGstActive && selectedInvoice.cgst > 0 ? 18 : 0)) > 0) && (
                        <div className="flex justify-between text-[#5f587a]">
                          <span>
                            Tax / GST ({selectedInvoice.taxPct ?? 18}%)
                          </span>
                          <span className="font-bold text-[#14102a] tabular-nums">
                            ₹{Number((selectedInvoice.cgst || 0) + (selectedInvoice.sgst || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      )}
                      <div
                        className="mt-1 px-3 py-2 rounded-[5px] text-white font-extrabold text-sm flex justify-between items-center"
                        style={{ background: 'linear-gradient(110deg, #2E0FB8, #7B3DFF 60%, #B57BFF)' }}
                      >
                        <span>Grand Total</span>
                        <span className="tabular-nums">
                          ₹{Number(selectedInvoice.grandTotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 pb-5 pr-5 border-t border-[#F1F4FA] text-xs">
                    <div className="relative pl-5">
                      <div className="absolute left-0 top-0 bottom-0 w-2 bg-[#7B3DFF]" />
                      <div className="font-extrabold text-[#14102a]">CONTACT</div>
                      <div className="text-[#5f587a] mt-1">Phone: +91 82200 25350</div>
                      <div className="text-[#5f587a]">Website: {companyProfile.website || 'lucidargo.com'}</div>
                    </div>
                    <div>
                      <div className="text-xl font-extrabold text-[#14102a] leading-none">Thank You</div>
                      <div className="text-[11px] font-extrabold text-[#7B3DFF] mt-1.5">Terms and Conditions</div>
                      <p className="text-[10.5px] text-[#5f587a] mt-0.5 leading-snug">
                        Please pay within 14 days by bank transfer, GPay or PhonePe.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Drawer Sticky Footer with Print Button */}
              <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-[5px] transition cursor-pointer"
                >
                  Close
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(selectedInvoice)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#0752F3] text-[#0752F3] hover:bg-blue-50 text-xs font-bold rounded-[5px] transition cursor-pointer active:scale-95"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit Invoice</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePrint(selectedInvoice)}
                    className="inline-flex items-center gap-2 px-5 py-2 bg-[#04267C] hover:bg-[#0752F3] text-white text-xs font-black uppercase tracking-wider rounded-[5px] shadow-md transition active:scale-95 cursor-pointer"
                  >
                    <Printer className="h-4 w-4" />
                    <span>PRINT INVOICE</span>
                  </button>
                </div>
              </div>

            </div>
          </aside>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          DIRECT IN-PAGE A4 PRINTOUT PORTAL (No New Tab Opened)
      ══════════════════════════════════════════════════════════ */}
      {printingInvoice &&
        createPortal(
          <>
            <style>{`
              @media print {
                @page {
                  size: A4 portrait;
                  margin: 0mm;
                }
                html, body {
                  background: #ffffff !important;
                  margin: 0 !important;
                  padding: 0 !important;
                  width: 100% !important;
                  height: auto !important;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                body > *:not(.la-direct-print-portal) {
                  display: none !important;
                }
                .la-direct-print-portal {
                  display: block !important;
                  width: 100% !important;
                  background: #ffffff !important;
                }
              }
            `}</style>
            <div className="la-direct-print-portal hidden print:block bg-white text-[#14102a] font-sans">
              <div className="relative w-[210mm] min-h-[297mm] mx-auto bg-white overflow-hidden flex flex-col">
                <img
                  src="/Logo.png"
                  alt=""
                  className="absolute right-[-70px] bottom-[40px] w-[430px] h-[400px] object-contain opacity-[0.05] pointer-events-none z-0"
                />

                <div
                  className="relative z-10"
                  style={{ height: '12px', background: 'linear-gradient(90deg, #2E0FB8, #7B3DFF 55%, #B57BFF)' }}
                />

                <div className="relative z-10 flex justify-between items-stretch pt-[30px]">
                  <div className="relative py-[6px] pl-[38px]">
                    <div className="absolute left-0 top-0 bottom-0 w-[11px] bg-[#7B3DFF]" />
                    <h1 className="m-0 text-[68px] leading-[0.95] font-extrabold tracking-[-0.02em] text-[#14102a]">
                      INVOICE
                    </h1>
                    <div className="grid grid-cols-[44px_1fr] gap-x-1.5 gap-y-0.5 mt-[10px] text-[13px]">
                      <span className="text-[#5f587a]">No</span>
                      <span className="font-semibold text-[#14102a]">
                        : {formatInvoiceNumber(printingInvoice.invoiceNumber || printingInvoice.id)}
                      </span>
                      <span className="text-[#5f587a]">Date</span>
                      <span className="font-semibold text-[#14102a]">
                        : {printingInvoice.date || '09/12/2026'}{printingInvoice.time ? ` · ${printingInvoice.time}` : ''}
                      </span>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-[#F5F3FF] to-[#eeeef2] py-[14px] px-[28px] flex items-center justify-end gap-[18px]">
                    <b className="block text-[38px] font-black tracking-[0.02em] text-[#14102a] leading-none uppercase">
                      LUCID<span className="text-[#7B3DFF]">ARGO</span>
                    </b>
                    <div className="w-[114px] h-[114px] rounded-full bg-white border-2 border-[#7B3DFF]/30 flex items-center justify-center p-[8px] shrink-0">
                      <img src="/Logo.png" alt="Lucidargo logo" className="w-full h-full object-contain" />
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-[26px] bg-[#eeeef2] py-[22px] pr-[44px] pl-[38px] flex justify-between gap-5">
                  <div className="absolute right-0 top-[16px] h-[78px] w-[11px] bg-[#7B3DFF]" />
                  <div>
                    <h4 className="m-0 mb-2 text-[14px] font-extrabold text-[#14102a]">Bill To</h4>
                    <div className="grid grid-cols-[62px_12px_1fr] items-start text-[13px] leading-[1.85]">
                      <span className="text-[#5f587a]">Name</span>
                      <span>:</span>
                      <span className="font-semibold text-[#14102a]">{printingInvoice.clientName || 'Client name'}</span>

                      <span className="text-[#5f587a]">Phone</span>
                      <span>:</span>
                      <span className="font-medium text-[#14102a]">{printingInvoice.clientPhone || '+91 00000 00000'}</span>

                      {printingInvoice.clientEmail && printingInvoice.clientEmail.trim() !== 'client@example.com' && (
                        <>
                          <span className="text-[#5f587a]">Mail</span>
                          <span>:</span>
                          <span className="font-medium text-[#14102a]">{printingInvoice.clientEmail}</span>
                        </>
                      )}

                      <span className="text-[#5f587a]">Address</span>
                      <span>:</span>
                      <span className="font-medium text-[#14102a] max-w-[260px]">
                        {printingInvoice.address && printingInvoice.address !== '—' ? printingInvoice.address : 'Client address'}
                      </span>

                      {isGstActive &&
                        (printingInvoice.taxPct !== undefined ? Number(printingInvoice.taxPct) > 0 : (printingInvoice.cgst || 0) > 0) &&
                        printingInvoice.gstNumber &&
                        printingInvoice.gstNumber !== '—' && (
                          <>
                            <span className="text-[#5f587a]">GSTIN</span>
                            <span>:</span>
                            <span className="font-semibold text-[#14102a]">{printingInvoice.gstNumber}</span>
                          </>
                        )}
                    </div>
                  </div>

                  <div className="text-right text-[12.5px] leading-[1.6] pr-[12px]">
                    <b className="block text-[14px] font-extrabold text-[#14102a] mb-1">Payment Method</b>
                    <p className="m-0 mb-2 text-[#14102a]">
                      {bankSettings.bankName || 'State Bank of India (SBI)'}
                      <br />
                      <strong className="font-bold">{(bankSettings.accountHolder || 'RAJESH D').replace(/^Mr\.\s*/i, '')}</strong>
                      <br />
                      A/C {bankSettings.accountNumber || '35168190738'}
                      <br />
                      IFSC {bankSettings.ifscCode || 'SBIN0013834'}
                    </p>
                    <p className="m-0 text-[#14102a]">
                      GPay / PhonePe
                      <br />
                      <strong className="font-bold">{bankSettings.gpayNumber || '8220025350'}</strong>
                    </p>
                  </div>
                </div>

                <div className="relative z-10 px-[38px] mt-[22px]">
                  <table className="w-full border-collapse text-[13.5px]">
                    <thead>
                      <tr className="text-left text-[#7B3DFF] font-extrabold text-[13.5px]">
                        <th className="py-[12px] px-[8px] w-[48px]">No</th>
                        <th className="py-[12px] px-[8px]">Item Description</th>
                        <th className="py-[12px] px-[8px] text-right w-[140px]">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(Array.isArray(printingInvoice.items) && printingInvoice.items.length > 0
                        ? printingInvoice.items
                        : [{ id: 1, description: 'Service Item', price: printingInvoice.grandTotal || 0 }]
                      ).map((item: any, idx: number) => {
                        const price = Number(item.total ?? item.price) || 0;
                        return (
                          <tr key={item.id || idx} className={idx % 2 === 0 ? 'bg-[#eeeef2]' : 'bg-white'}>
                            <td className="py-[9px] px-[8px] font-semibold text-[#14102a]">{idx + 1}</td>
                            <td className="py-[9px] px-[8px] font-semibold text-[#14102a]">{item.description}</td>
                            <td className="py-[9px] px-[8px] text-right font-bold text-[#14102a] tabular-nums">
                              ₹{price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {(() => {
                  const sub = Number(printingInvoice.subtotal ?? printingInvoice.grandTotal ?? 0);
                  const taxPct =
                    printingInvoice.taxPct !== undefined
                      ? Number(printingInvoice.taxPct)
                      : isGstActive && (printingInvoice.cgst || 0) > 0
                      ? 18
                      : 0;
                  const taxAmt = (sub * taxPct) / 100;
                  const grand = Number(printingInvoice.grandTotal ?? sub + taxAmt);
                  return (
                    <div className="relative z-10 mt-[18px] mr-[38px] ml-auto w-[300px] border-t-2 border-[#8b87a0] pt-[10px]">
                      <div className="flex justify-between items-center py-1 px-2 text-[13.5px] text-[#5f587a]">
                        <span>Subtotal</span>
                        <span className="font-semibold text-[#14102a] tabular-nums">
                          ₹{sub.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      {taxPct > 0 && (
                        <div className="flex justify-between items-center py-1 px-2 text-[13.5px] text-[#5f587a]">
                          <span>Tax / GST ({taxPct}%)</span>
                          <span className="font-semibold text-[#14102a] tabular-nums">
                            ₹{taxAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      )}
                      <div
                        className="mt-1.5 px-3 py-[11px] rounded-[5px] text-white font-extrabold text-[17px] flex justify-between items-center"
                        style={{ background: 'linear-gradient(110deg, #2E0FB8, #7B3DFF 60%, #B57BFF)' }}
                      >
                        <span>Grand Total</span>
                        <span className="tabular-nums">
                          ₹{grand.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <div className="relative z-10 mt-auto grid grid-cols-2 gap-[30px] pt-[30px] pr-[38px] pb-[34px] pl-0">
                  <div className="relative pl-[38px] text-[13px]">
                    <div className="absolute left-0 top-0 bottom-0 w-[11px] bg-[#7B3DFF]" />
                    <p className="m-0 mb-2 leading-[1.5] pb-[10px] border-b-2 border-[#8b87a0] text-[#14102a]">
                      Web apps, mobile apps, SaaS and AI integration.
                    </p>
                    <h5 className="m-0 mb-1.5 text-[14px] font-extrabold text-[#14102a]">CONTACT</h5>
                    <div className="grid grid-cols-[62px_12px_1fr] text-[12.5px] leading-[1.7]">
                      <span className="text-[#5f587a]">Phone</span>
                      <span>:</span>
                      <span className="font-semibold text-[#14102a]">
                        {companyProfile.phone || '+91 82200 25350'}
                      </span>
                      <span className="text-[#5f587a]">Website</span>
                      <span>:</span>
                      <span className="font-semibold text-[#14102a]">
                        {companyProfile.website || 'lucidargo.com'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h2 className="m-0 text-[38px] font-extrabold tracking-[-0.02em] text-[#14102a] leading-none">
                      Thank You
                    </h2>
                    <h6 className="mt-3 mb-1.5 text-[13px] font-extrabold text-[#7B3DFF]">
                      Terms and Conditions
                    </h6>
                    <p className="m-0 text-[12px] leading-[1.6] text-[#5f587a]">
                      Please pay within 14 days of the issue date by bank transfer, GPay or PhonePe. Share the payment reference with us once paid.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>,
          document.body
        )}

    </div>
  );
}

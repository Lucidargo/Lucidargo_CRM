import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Users,
  LayoutGrid,
  BarChart2,
  Trash2,
  Save,
  FileText,
  ChevronDown,
  Clock,
  RotateCw,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';

const numberToWords = (num: number) => {
  if (!num || isNaN(num) || num <= 0) return 'ZERO RUPEES ONLY';
  const a = [
    '', 'ONE ', 'TWO ', 'THREE ', 'FOUR ', 'FIVE ', 'SIX ', 'SEVEN ', 'EIGHT ', 'NINE ',
    'TEN ', 'ELEVEN ', 'TWELVE ', 'THIRTEEN ', 'FOURTEEN ', 'FIFTEEN ', 'SIXTEEN ',
    'SEVENTEEN ', 'EIGHTEEN ', 'NINETEEN '
  ];
  const b = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];

  const inWords = (n: number): string => {
    if (n === 0) return '';
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : ' ');
    if (n < 1000) return a[Math.floor(n / 100)] + 'HUNDRED ' + inWords(n % 100);
    if (n < 100000) return inWords(Math.floor(n / 1000)) + 'THOUSAND ' + inWords(n % 1000);
    if (n < 10000000) return inWords(Math.floor(n / 100000)) + 'LAKH ' + inWords(n % 100000);
    return inWords(Math.floor(n / 10000000)) + 'CRORE ' + inWords(n % 10000000);
  };

  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);
  let result = inWords(rupees).trim() + ' RUPEES';
  if (paise > 0) {
    result += ' AND ' + inWords(paise).trim() + ' PAISE';
  }
  return result + ' ONLY';
};

export const formatInvoiceNumber = (num: any) => {
  if (!num) return 'LA-2026-001';
  const str = String(num).trim().replace(/^#/, '');
  if (/^LA-\d{4}-\d+$/.test(str)) return str;
  const trailing = str.match(/(?:^|-)(\d+)$/);
  const digits = trailing ? trailing[1] : str.replace(/\D/g, '');
  const padNum = digits ? digits.slice(-3).padStart(3, '0') : '001';
  return `LA-2026-${padNum}`;
};

const getNowDateStr = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getNowTimeStr = (d = new Date()) => {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
};

const formatDisplayDate = (isoDate: string) => {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-');
  return y && m && d ? `${d}/${m}/${y}` : isoDate;
};

const formatDisplayTime = (time24: string) => {
  if (!time24) return '';
  const [hhStr, mmStr, ssStr] = time24.split(':');
  const h = parseInt(hhStr || '0', 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = String(h % 12 || 12).padStart(2, '0');
  return `${h12}:${mmStr || '00'}:${ssStr || '00'} ${ampm}`;
};

export default function BuildInvoice() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const [billingMode, setBillingMode] = useState<'WITH_GST' | 'WITHOUT_GST'>('WITHOUT_GST');
  const [taxPct, setTaxPct] = useState<number>(0);

  // Live running Date & Time (editable manually at any time)
  const [invoiceDate, setInvoiceDate] = useState<string>(() => getNowDateStr());
  const [invoiceTime, setInvoiceTime] = useState<string>(() => getNowTimeStr());
  const [isLiveClock, setIsLiveClock] = useState<boolean>(() => !editId);

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [address, setAddress] = useState('');

  const [items, setItems] = useState<Array<{ id: number; description: string; price: number | string }>>([
    { id: 1, description: '', price: '' },
  ]);

  // Tick every second when live clock is active
  useEffect(() => {
    if (!isLiveClock) return;
    const timer = setInterval(() => {
      const now = new Date();
      setInvoiceDate(getNowDateStr(now));
      setInvoiceTime(getNowTimeStr(now));
    }, 1000);
    return () => clearInterval(timer);
  }, [isLiveClock]);

  useEffect(() => {
    if (editId) {
      try {
        const stored = localStorage.getItem('crm_billing_invoices_v1');
        if (stored) {
          const list = JSON.parse(stored);
          const found = list.find(
            (inv: any) => String(inv.id) === String(editId) || String(inv.invoiceNumber) === String(editId)
          );
          if (found) {
            setClientName(found.clientName || '');
            setClientPhone(found.clientPhone || '');
            setClientEmail(found.clientEmail && found.clientEmail !== 'client@example.com' ? found.clientEmail : '');
            setGstNumber(found.gstNumber || '');
            setAddress(found.address || '');
            if (found.isoDate) setInvoiceDate(found.isoDate);
            if (found.isoTime) setInvoiceTime(found.isoTime);
            const mode = found.billingMode === 'WITHOUT GST (0%)' || found.taxPct === 0 ? 'WITHOUT_GST' : 'WITH_GST';
            setBillingMode(mode);
            setTaxPct(found.taxPct !== undefined ? Number(found.taxPct) : mode === 'WITH_GST' ? 18 : 0);
            if (Array.isArray(found.items) && found.items.length > 0) {
              setItems(
                found.items.map((it: any, i: number) => ({
                  id: it.id || i + 1,
                  description: it.description || '',
                  price: it.total ?? it.price ?? 0,
                }))
              );
            }
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, [editId]);

  const handleBillingModeChange = (mode: 'WITH_GST' | 'WITHOUT_GST') => {
    setBillingMode(mode);
    setTaxPct(mode === 'WITH_GST' ? 18 : 0);
  };

  const { subtotal, cgst, sgst, taxAmount, grandTotal } = useMemo(() => {
    const sub = items.reduce((acc, it) => acc + (Number(it.price) || 0), 0);
    const pct = Math.max(0, Number(taxPct) || 0);
    const totalTax = Number(((sub * pct) / 100).toFixed(2));
    const c = Number((totalTax / 2).toFixed(2));
    const s = Number((totalTax / 2).toFixed(2));
    const total = Number((sub + totalTax).toFixed(2));
    return { subtotal: sub, cgst: c, sgst: s, taxAmount: totalTax, grandTotal: total };
  }, [items, taxPct]);

  const addItem = () => {
    setItems((prev) => [...prev, { id: Date.now(), description: '', price: '' }]);
  };

  const updateItem = (id: number, field: string, value: any) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  };

  const removeItem = (id: number) => {
    if (items.length <= 1) {
      toast.error('Invoice must have at least one item');
      return;
    }
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const persistInvoice = () => {
    const dateFormatted = formatDisplayDate(invoiceDate);
    const timeFormatted = formatDisplayTime(invoiceTime);

    let list: any[] = [];
    try {
      const stored = localStorage.getItem('crm_billing_invoices_v1');
      if (stored) list = JSON.parse(stored);
    } catch (err) {
      console.error(err);
    }

    const usedNums = new Set<number>();
    list.forEach((inv) => {
      const str = String(inv.invoiceNumber || inv.id).trim();
      const trailing = str.match(/(?:^|-)(\d+)$/);
      const digits = trailing ? trailing[1] : str.replace(/\D/g, '');
      const n = parseInt(digits, 10);
      if (!isNaN(n) && n > 0) {
        usedNums.add(n);
      }
    });

    let nextNum = 1;
    while (usedNums.has(nextNum)) {
      nextNum++;
    }

    const invoiceNum = editId
      ? list.find((i) => String(i.id) === String(editId))?.invoiceNumber || formatInvoiceNumber(nextNum)
      : formatInvoiceNumber(nextNum);

    const hasTax = (Number(taxPct) || 0) > 0;

    const newInvoice = {
      id: editId || String(nextNum),
      invoiceNumber: formatInvoiceNumber(invoiceNum),
      date: dateFormatted,
      time: timeFormatted,
      isoDate: invoiceDate,
      isoTime: invoiceTime,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim() || '+91 00000 00000',
      clientEmail: clientEmail.trim(),
      gstNumber: hasTax ? (gstNumber.trim() || '—') : '',
      billingMode: hasTax ? `WITH GST (${taxPct}%)` : 'WITHOUT GST (0%)',
      taxPct: Number(taxPct) || 0,
      address: address.trim() || '—',
      items: items.map((it) => {
        const p = Number(it.price) || 0;
        return {
          id: it.id,
          description: it.description || 'Service Item',
          price: p,
          total: p,
        };
      }),
      subtotal,
      cgst: hasTax ? cgst : 0,
      sgst: hasTax ? sgst : 0,
      grandTotal,
      grandTotalFormatted: `₹${grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      words: numberToWords(grandTotal),
      status: 'PAID',
    };

    try {
      if (editId) {
        list = list.map((inv) =>
          String(inv.id) === String(editId) || String(inv.invoiceNumber) === String(editId) ? newInvoice : inv
        );
      } else {
        list = [newInvoice, ...list];
      }
      localStorage.setItem('crm_billing_invoices_v1', JSON.stringify(list));
    } catch (err) {
      console.error(err);
    }

    return newInvoice;
  };

  const handleSaveInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      toast.error('Please enter Client Name');
      return;
    }
    const saved = persistInvoice();
    toast.success(`Invoice ${saved.invoiceNumber} saved!`);
    navigate('/billing/view-invoice');
  };

  return (
    <div className="space-y-6 w-full pb-12 font-sans select-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <PageHeader
          title="Build Lucidargo A4 Invoice"
          subtitle="Generate print-ready Lucidargo A4 invoices with live date-time and automatic totals."
        />
        <button
          type="button"
          onClick={() => navigate('/billing/view-invoice')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[5px] border border-[#EAEEF6] bg-white hover:bg-[#F5F3FF] text-xs font-bold text-[#14102a] transition shadow-2xs self-start cursor-pointer"
        >
          <FileText className="h-4 w-4 text-[#7B3DFF]" />
          <span>Invoice Repository</span>
        </button>
      </div>

      <form onSubmit={handleSaveInvoice} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: BILL TO & DATE/TIME */}
          <div className="card bg-white p-6 border border-[#EAEEF6] shadow-card rounded-[5px] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F4FA] pb-3">
              <div className="flex items-center gap-2 text-[#14102a] font-extrabold text-xs uppercase tracking-wider">
                <span className="w-1.5 h-4 bg-[#7B3DFF] inline-block" />
                <Users className="h-4 w-4 text-[#7B3DFF] stroke-[2.2]" />
                <span>Bill To (Client Details)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-[5px] ${isLiveClock ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isLiveClock ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  {isLiveClock ? 'Live Clock' : 'Manual Time'}
                </span>
                {!isLiveClock && (
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      setInvoiceDate(getNowDateStr(now));
                      setInvoiceTime(getNowTimeStr(now));
                      setIsLiveClock(true);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7B3DFF] hover:underline cursor-pointer"
                  >
                    <RotateCw className="h-3 w-3" />
                    Sync Live
                  </button>
                )}
              </div>
            </div>

            {/* Invoice Date, Time, Billing Mode & Tax % */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold uppercase text-[#5f587a] tracking-wider flex items-center gap-1">
                  <span>Invoice Date</span>
                </label>
                <input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => {
                    setIsLiveClock(false);
                    setInvoiceDate(e.target.value);
                  }}
                  className="w-full h-10 px-3 bg-[#eeeef2]/60 border border-slate-200 rounded-[5px] text-xs font-bold text-[#14102a] focus:bg-white focus:border-[#7B3DFF] outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold uppercase text-[#5f587a] tracking-wider flex items-center gap-1">
                  <Clock className="h-3 w-3 text-[#7B3DFF]" />
                  <span>Invoice Time</span>
                </label>
                <input
                  type="time"
                  step="1"
                  value={invoiceTime}
                  onChange={(e) => {
                    setIsLiveClock(false);
                    setInvoiceTime(e.target.value);
                  }}
                  className="w-full h-10 px-3 bg-[#eeeef2]/60 border border-slate-200 rounded-[5px] text-xs font-bold text-[#14102a] focus:bg-white focus:border-[#7B3DFF] outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold uppercase text-[#5f587a] tracking-wider">
                  Billing Mode
                </label>
                <div className="relative">
                  <select
                    value={billingMode}
                    onChange={(e) => handleBillingModeChange(e.target.value as 'WITH_GST' | 'WITHOUT_GST')}
                    className="w-full h-10 px-3 pr-8 bg-white border border-[#7B3DFF] rounded-[5px] text-xs font-bold text-[#14102a] outline-none appearance-none cursor-pointer"
                  >
                    <option value="WITHOUT_GST">WITHOUT GST (0%)</option>
                    <option value="WITH_GST">WITH GST (18%)</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7B3DFF] pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold uppercase text-[#5f587a] tracking-wider">
                  Tax / GST (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={taxPct}
                  onChange={(e) => {
                    const v = Math.max(0, Number(e.target.value) || 0);
                    setTaxPct(v);
                    setBillingMode(v > 0 ? 'WITH_GST' : 'WITHOUT_GST');
                  }}
                  className="w-full h-10 px-3 bg-[#eeeef2]/60 border border-slate-200 rounded-[5px] text-xs font-bold text-[#14102a] focus:bg-white focus:border-[#7B3DFF] outline-none transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold uppercase text-[#5f587a] tracking-wider">
                  Client Name *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Client name"
                  className="w-full h-10 px-3 bg-[#eeeef2]/60 border border-slate-200 rounded-[5px] text-xs font-bold text-[#14102a] placeholder:text-slate-400 focus:bg-white focus:border-[#7B3DFF] outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold uppercase text-[#5f587a] tracking-wider">
                  Phone
                </label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+91 00000 00000"
                  className="w-full h-10 px-3 bg-[#eeeef2]/60 border border-slate-200 rounded-[5px] text-xs font-bold text-[#14102a] placeholder:text-slate-400 focus:bg-white focus:border-[#7B3DFF] outline-none transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold uppercase text-[#5f587a] tracking-wider">
                  Mail
                </label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full h-10 px-3 bg-[#eeeef2]/60 border border-slate-200 rounded-[5px] text-xs font-bold text-[#14102a] placeholder:text-slate-400 focus:bg-white focus:border-[#7B3DFF] outline-none transition"
                />
              </div>

              {taxPct > 0 && (
                <div className="space-y-1">
                  <label className="text-[10.5px] font-extrabold uppercase text-[#5f587a] tracking-wider">
                    Client GSTIN
                  </label>
                  <input
                    type="text"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    placeholder="33AAAAA0000A1Z5"
                    className="w-full h-10 px-3 bg-[#eeeef2]/60 border border-slate-200 rounded-[5px] text-xs font-bold text-[#14102a] placeholder:text-slate-400 focus:bg-white focus:border-[#7B3DFF] outline-none transition uppercase"
                  />
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10.5px] font-extrabold uppercase text-[#5f587a] tracking-wider">
                Address
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Client address"
                className="w-full min-h-[72px] p-3 bg-[#eeeef2]/60 border border-slate-200 rounded-[5px] text-xs font-medium text-[#14102a] placeholder:text-slate-400 focus:bg-white focus:border-[#7B3DFF] outline-none transition resize-y"
              />
            </div>
          </div>

          {/* Card 2: INVOICE ITEMS (With Qty, Price, Total) */}
          <div className="card bg-white p-6 border border-[#EAEEF6] shadow-card rounded-[5px] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#14102a] font-extrabold text-xs uppercase tracking-wider">
                <span className="w-1.5 h-4 bg-[#7B3DFF] inline-block" />
                <LayoutGrid className="h-4 w-4 text-[#7B3DFF] stroke-[2.2]" />
                <span>Invoice Items</span>
              </div>
              <button
                type="button"
                onClick={addItem}
                className="px-3 py-1.5 rounded-[5px] bg-[#E9D6FF] hover:bg-[#7B3DFF] text-[#7B3DFF] hover:text-white text-xs font-extrabold transition cursor-pointer"
              >
                + Add item
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item, idx) => {
                const lineTotal = Number(item.price) || 0;
                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-[5px] border border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-3 items-end ${
                      idx % 2 === 0 ? 'bg-[#eeeef2]/70' : 'bg-white'
                    }`}
                  >
                    <div className="md:col-span-6 space-y-1">
                      <label className="text-[10px] font-extrabold uppercase text-[#5f587a] tracking-wider">
                        Item Description
                      </label>
                      <input
                        type="text"
                        required
                        value={item.description}
                        onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                        placeholder="e.g. Website design"
                        className="w-full h-9 px-3 bg-white border border-slate-200 rounded-[5px] text-xs font-bold text-[#14102a] outline-none focus:border-[#7B3DFF] transition"
                      />
                    </div>

                    <div className="md:col-span-3 space-y-1">
                      <label className="text-[10px] font-extrabold uppercase text-[#5f587a] tracking-wider">
                        Price
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        step="any"
                        value={item.price}
                        onChange={(e) => updateItem(item.id, 'price', e.target.value)}
                        placeholder="25000"
                        className="w-full h-9 px-3 bg-white border border-slate-200 rounded-[5px] text-xs font-bold text-[#14102a] outline-none focus:border-[#7B3DFF] transition"
                      />
                    </div>

                    <div className="md:col-span-2 space-y-1">
                      <label className="text-[10px] font-extrabold uppercase text-[#5f587a] tracking-wider">
                        Total
                      </label>
                      <div className="h-9 flex items-center font-extrabold text-xs text-[#14102a] tabular-nums">
                        ₹{lineTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>

                    <div className="md:col-span-1 flex items-center justify-end h-9">
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-slate-400 hover:text-rose-500 p-1.5 transition cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 className="h-4 w-4 stroke-[1.8]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT SUMMARY CARD (Hides Tax row when taxPct === 0) */}
        <div className="card bg-white p-6 border border-[#EAEEF6] shadow-card rounded-[5px] space-y-5 sticky top-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#14102a] font-extrabold text-xs uppercase tracking-wider">
              <BarChart2 className="h-4 w-4 text-[#7B3DFF] stroke-[2.2]" />
              <span>Summary</span>
            </div>
            <span className="text-[10.5px] font-bold text-[#5f587a] tabular-nums">
              {formatDisplayDate(invoiceDate)} &middot; {formatDisplayTime(invoiceTime)}
            </span>
          </div>

          <div className="space-y-2.5 text-xs font-semibold border-t-2 border-[#8b87a0] pt-3">
            <div className="flex items-center justify-between text-[#5f587a]">
              <span>Subtotal</span>
              <span className="text-[#14102a] font-bold tabular-nums">
                ₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            {taxPct > 0 && (
              <div className="flex items-center justify-between text-[#5f587a]">
                <span>Tax / GST ({taxPct}%)</span>
                <span className="text-[#14102a] font-bold tabular-nums">
                  ₹{taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            )}
          </div>

          <div
            className="px-4 py-3 rounded-[5px] text-white font-extrabold flex items-center justify-between shadow-sm"
            style={{ background: 'linear-gradient(110deg, #2E0FB8, #7B3DFF 60%, #B57BFF)' }}
          >
            <span className="text-sm">Grand Total</span>
            <span className="text-lg tabular-nums">
              ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <p className="text-[10.5px] text-[#5f587a] uppercase text-center tracking-wide font-semibold">
            {numberToWords(grandTotal)}
          </p>

          <div className="pt-1">
            <button
              type="submit"
              className="w-full h-11 bg-[#7B3DFF] hover:bg-[#2E0FB8] text-white text-xs font-extrabold uppercase tracking-wider rounded-[5px] shadow-md flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer"
            >
              <Save className="h-4 w-4 stroke-[2]" />
              <span>Save Invoice</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

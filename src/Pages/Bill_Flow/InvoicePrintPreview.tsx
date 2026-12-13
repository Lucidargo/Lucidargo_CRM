import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X, Printer, Moon, Sun } from 'lucide-react';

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

const DEFAULT_COMPANY = {
  companyName: 'LUCIDARGO TECHNOLOGIES PRIVATE LIMITED',
  tradeName: 'Lucidargo',
  tagline: 'Clarity Beyond Complexity.',
  website: 'lucidargo.com',
  address: 'K.S. Complex, Suppan Street, Allinagaram, Theni - 625531, Tamil Nadu',
  email: 'accounts@lucidargo.com',
  phone: '+91 82200 25350',
  gstin: '33AAECR8890M1Z2',
  showGstin: true,
};

function sanitizeCompanyProfile(raw: any) {
  if (!raw) return DEFAULT_COMPANY;
  const isLegacy =
    !raw.companyName ||
    /lucidrun|ravnex/i.test(raw.companyName) ||
    /lucidrun|ravnex/i.test(raw.email || '');
  if (isLegacy) {
    return {
      ...DEFAULT_COMPANY,
      ...raw,
      companyName: DEFAULT_COMPANY.companyName,
      tradeName: DEFAULT_COMPANY.tradeName,
      website: raw.website || DEFAULT_COMPANY.website,
      email: /lucidrun|ravnex/i.test(raw.email || '') ? DEFAULT_COMPANY.email : (raw.email || DEFAULT_COMPANY.email),
    };
  }
  return { ...DEFAULT_COMPANY, ...raw };
}

export default function InvoicePrintPreview() {
  const [searchParams] = useSearchParams();
  const invoiceId = searchParams.get('id');
  const [invoice, setInvoice] = useState<any>(null);
  const [darkBackdrop, setDarkBackdrop] = useState(false);

  const [bankSettings] = useState(() => {
    try {
      const stored = localStorage.getItem('leadflow_bank_settings_v1');
      if (stored) return JSON.parse(stored);
    } catch {}
    return {
      accountHolder: 'RAJESH D',
      bankName: 'State Bank of India (SBI)',
      branch: 'Palanichettipatti (13834)',
      accountNumber: '35168190738',
      ifscCode: 'SBIN0013834',
      gpayNumber: '8220025350',
      gstin: '33AAECR8890M1Z2',
    };
  });

  const [companyProfile] = useState(() => {
    try {
      const stored = localStorage.getItem('leadflow_company_profile_v1');
      if (stored) return sanitizeCompanyProfile(JSON.parse(stored));
    } catch {}
    return DEFAULT_COMPANY;
  });

  const isGstActive = companyProfile.showGstin !== false;

  useEffect(() => {
    if (invoice) {
      const printTimer = setTimeout(() => {
        window.print();
      }, 500);
      return () => clearTimeout(printTimer);
    }
  }, [invoice]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        window.close();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    try {
      const stored = localStorage.getItem('crm_billing_invoices_v1');
      if (stored) {
        const list = JSON.parse(stored);
        const paramStr = String(invoiceId || '').trim();
        const paramDigits = paramStr.replace(/\D/g, '');

        const found = list.find((i: any) => {
          const iId = String(i.id || '').trim();
          const iNum = String(i.invoiceNumber || '').trim();
          const iDigits = iNum.replace(/\D/g, '') || iId.replace(/\D/g, '');

          return (
            iId === paramStr ||
            iNum === paramStr ||
            formatInvoiceNumber(iNum) === formatInvoiceNumber(paramStr) ||
            (paramDigits && iDigits && paramDigits === iDigits)
          );
        });

        if (found) {
          const items =
            Array.isArray(found.items) && found.items.length > 0
              ? found.items.map((it: any, idx: number) => ({
                  id: it.id || idx + 1,
                  description: it.description || 'Service Item',
                  price: Number(it.total ?? it.price) || 0,
                }))
              : [
                  { id: 1, description: 'Website design', price: 25000 },
                  { id: 2, description: 'Web development', price: 15000 },
                  { id: 3, description: 'Hosting and domain setup', price: 3000 },
                ];

          const subtotal = items.reduce((s: number, it: any) => s + it.price, 0);
          const hasGst = found.billingMode !== 'WITHOUT GST (0%)' && isGstActive;
          const taxPct = found.taxPct !== undefined ? Number(found.taxPct) : (hasGst ? 18 : 0);
          const taxAmt = (subtotal * taxPct) / 100;

          setInvoice({
            ...found,
            invoiceNumber: formatInvoiceNumber(found.invoiceNumber || found.id),
            date: found.date || new Date().toLocaleDateString('en-GB'),
            clientName: found.clientName || 'Client name',
            clientPhone: found.clientPhone || '+91 00000 00000',
            clientEmail: found.clientEmail && found.clientEmail !== 'client@example.com' ? found.clientEmail.trim() : '',
            address: found.address && found.address !== '—' ? found.address : 'Client address',
            gstNumber: found.gstNumber && found.gstNumber !== '—' ? found.gstNumber : '',
            items,
            subtotal,
            taxPct,
            grandTotal: subtotal + taxAmt,
          });
          return () => window.removeEventListener('keydown', handleKeyDown);
        }
      }
    } catch (e) {
      console.error(e);
    }

    const defaultItems = [
      { id: 1, description: 'Website design', price: 25000 },
      { id: 2, description: 'Web development', price: 15000 },
      { id: 3, description: 'Hosting and domain setup', price: 3000 },
    ];
    setInvoice({
      id: '4',
      invoiceNumber: formatInvoiceNumber(invoiceId || '4'),
      date: new Date().toLocaleDateString('en-GB'),
      clientName: 'Client name',
      clientPhone: '+91 00000 00000',
      clientEmail: '',
      address: 'Client address',
      gstNumber: '',
      items: defaultItems,
      subtotal: 43000,
      taxPct: 0,
      grandTotal: 43000,
    });

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [invoiceId, isGstActive]);

  if (!invoice) return null;

  const fmtMoney = (n: number) =>
    Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .la-invoice-page,
        .la-invoice-page * {
          font-family: 'Plus Jakarta Sans', system-ui, sans-serif !important;
          box-sizing: border-box;
        }

        .la-invoice-page {
          position: relative;
          width: 210mm;
          min-height: 297mm;
          margin: 0 auto;
          background: #ffffff;
          box-shadow: 0 24px 70px rgba(60, 20, 160, 0.28);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          color: #14102a;
        }

        .la-invoice-page::before {
          content: "";
          position: absolute;
          right: -70px;
          bottom: 40px;
          width: 430px;
          height: 400px;
          background: url('/Logo.png') center/contain no-repeat;
          opacity: 0.05;
          pointer-events: none;
          z-index: 0;
        }

        .la-invoice-page > * {
          position: relative;
          z-index: 1;
        }

        @media print {
          @page {
            size: A4 portrait;
            margin: 0mm;
          }
          html, body, #root {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            min-height: 100% !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .la-print-hide {
            display: none !important;
          }
          .la-print-canvas {
            background: #ffffff !important;
            padding: 0 !important;
          }
          .la-invoice-page {
            box-shadow: none !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            min-height: 297mm !important;
          }
        }
      `}</style>

      <div
        className={`la-print-canvas min-h-screen py-6 px-3 sm:px-5 flex flex-col items-center transition-colors duration-300 ${
          darkBackdrop ? 'bg-[#150f26]' : 'bg-[#e4daf8]'
        }`}
      >
        {/* Top Action Bar (Hidden on print) */}
        <div className="la-print-hide w-full max-w-[210mm] mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#5f587a] font-semibold">
            <img src="/Logo.png" alt="Lucidargo" className="w-6 h-6 object-contain bg-white rounded-[5px] p-1 shadow-2xs" />
            <span className={darkBackdrop ? 'text-violet-200' : 'text-[#5f587a]'}>
              Lucidargo A4 Invoice &bull; <strong className={darkBackdrop ? 'text-white' : 'text-[#14102a]'}>{invoice.invoiceNumber}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkBackdrop(!darkBackdrop)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[5px] bg-white/90 hover:bg-white text-[#14102a] font-semibold shadow-2xs cursor-pointer transition"
            >
              {darkBackdrop ? <Sun className="h-3.5 w-3.5 text-[#7B3DFF]" /> : <Moon className="h-3.5 w-3.5 text-[#7B3DFF]" />}
              <span>{darkBackdrop ? 'Light' : 'Dark'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[5px] bg-[#7B3DFF] hover:bg-[#2E0FB8] text-white font-bold shadow-sm cursor-pointer transition"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={() => window.close()}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-[5px] bg-[#14102a] hover:bg-black text-white font-semibold cursor-pointer transition"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Exact Lucidargo A4 Invoice Sheet */}
        <div className="w-full overflow-x-auto pb-4 print:overflow-visible print:pb-0">
          <div className="la-invoice-page">
            {/* 1. Top Violet Gradient Bar */}
            <div
              style={{
                height: '12px',
                background: 'linear-gradient(90deg, #2E0FB8, #7B3DFF 55%, #B57BFF)',
              }}
            />

            {/* 2. Header Row: Bold INVOICE + Right Grey Logo Box */}
            <div className="flex justify-between items-stretch pt-[30px]">
              {/* Left: INVOICE + No & Date with 11px solid violet bar */}
              <div className="relative py-[6px] pl-[38px]">
                <div className="absolute left-0 top-0 bottom-0 w-[11px] bg-[#7B3DFF]" />
                <h1 className="m-0 text-[68px] leading-[0.95] font-extrabold tracking-[-0.02em] text-[#14102a]">
                  INVOICE
                </h1>
                <div className="grid grid-cols-[44px_1fr] gap-x-1.5 gap-y-0.5 mt-[10px] text-[13px]">
                  <span className="text-[#5f587a]">No</span>
                  <span className="font-semibold text-[#14102a]">: {invoice.invoiceNumber}</span>
                  <span className="text-[#5f587a]">Date</span>
                  <span className="font-semibold text-[#14102a]">
                    : {invoice.date}{invoice.time ? ` · ${invoice.time}` : ''}
                  </span>
                </div>
              </div>

              {/* Right: Big ALL-CAPS Company Name + Very Big Circular Logo (No Left Vertical Line) */}
              <div className="bg-gradient-to-br from-[#F5F3FF] to-[#eeeef2] py-[14px] px-[28px] flex items-center justify-end gap-[18px]">
                <b className="block text-[38px] font-black tracking-[0.02em] text-[#14102a] leading-none uppercase">
                  LUCID<span className="text-[#7B3DFF]">ARGO</span>
                </b>
                <div className="w-[114px] h-[114px] rounded-full bg-white border-2 border-[#7B3DFF]/30 shadow-sm flex items-center justify-center p-[8px] shrink-0">
                  <img
                    src="/Logo.png"
                    alt="Lucidargo logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            </div>

            {/* 3. Grey Bill To & Payment Method Band with 11px right violet tab */}
            <div className="relative mt-[26px] bg-[#eeeef2] py-[22px] pr-[44px] pl-[38px] flex justify-between gap-5">
              <div className="absolute right-0 top-[16px] h-[78px] w-[11px] bg-[#7B3DFF]" />

              {/* Left: Bill To */}
              <div>
                <h4 className="m-0 mb-2 text-[14px] font-extrabold text-[#14102a]">Bill To</h4>
                <div className="grid grid-cols-[62px_12px_1fr] items-start text-[13px] leading-[1.85]">
                  <span className="text-[#5f587a]">Name</span>
                  <span>:</span>
                  <span className="font-semibold text-[#14102a]">{invoice.clientName}</span>

                  <span className="text-[#5f587a]">Phone</span>
                  <span>:</span>
                  <span className="font-medium text-[#14102a]">{invoice.clientPhone || '+91 00000 00000'}</span>

                  {invoice.clientEmail && (
                    <>
                      <span className="text-[#5f587a]">Mail</span>
                      <span>:</span>
                      <span className="font-medium text-[#14102a]">{invoice.clientEmail}</span>
                    </>
                  )}

                  <span className="text-[#5f587a]">Address</span>
                  <span>:</span>
                  <span className="font-medium text-[#14102a] max-w-[260px]">{invoice.address}</span>

                  {isGstActive && Number(invoice.taxPct) > 0 && invoice.gstNumber && (
                    <>
                      <span className="text-[#5f587a]">GSTIN</span>
                      <span>:</span>
                      <span className="font-semibold text-[#14102a]">{invoice.gstNumber}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Right: Payment Method (Without Branch Line) */}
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

            {/* 4. Striped Items Table */}
            <div className="px-[38px] mt-[22px]">
              <table className="w-full border-collapse text-[13.5px]">
                <thead>
                  <tr className="text-left text-[#7B3DFF] font-extrabold text-[13.5px]">
                    <th className="py-[12px] px-[8px] w-[48px]">No</th>
                    <th className="py-[12px] px-[8px]">Item Description</th>
                    <th className="py-[12px] px-[8px] text-right w-[140px]">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items?.map((item: any, idx: number) => {
                    const price = Number(item.total ?? item.price) || 0;
                    return (
                      <tr
                        key={item.id || idx}
                        className={idx % 2 === 0 ? 'bg-[#eeeef2]' : 'bg-white'}
                      >
                        <td className="py-[9px] px-[8px] font-semibold text-[#14102a]">{idx + 1}</td>
                        <td className="py-[9px] px-[8px] font-semibold text-[#14102a]">{item.description}</td>
                        <td className="py-[9px] px-[8px] text-right font-bold text-[#14102a] tabular-nums">
                          ₹{fmtMoney(price)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* 5. Totals Block (Hide Tax row when taxPct === 0) */}
            <div className="mt-[18px] mr-[38px] ml-auto w-[300px] border-t-2 border-[#8b87a0] pt-[10px]">
              <div className="flex justify-between items-center py-1 px-2 text-[13.5px] text-[#5f587a]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#14102a] tabular-nums">₹{fmtMoney(invoice.subtotal)}</span>
              </div>
              {Number(invoice.taxPct) > 0 && (
                <div className="flex justify-between items-center py-1 px-2 text-[13.5px] text-[#5f587a]">
                  <span>Tax / GST ({invoice.taxPct}%)</span>
                  <span className="font-semibold text-[#14102a] tabular-nums">
                    ₹{fmtMoney((Number(invoice.subtotal) * Number(invoice.taxPct)) / 100)}
                  </span>
                </div>
              )}
              <div
                className="mt-1.5 px-3 py-[11px] rounded-[5px] text-white font-extrabold text-[17px] flex justify-between items-center"
                style={{
                  background: 'linear-gradient(110deg, #2E0FB8, #7B3DFF 60%, #B57BFF)',
                }}
              >
                <span>Grand Total</span>
                <span className="tabular-nums">₹{fmtMoney(invoice.grandTotal)}</span>
              </div>
            </div>

            {/* 6. Footer: Left Contact + Right Thank You & Terms */}
            <div className="mt-auto grid grid-cols-2 gap-[30px] pt-[30px] pr-[38px] pb-[34px] pl-0">
              {/* Left Contact with 11px violet bar */}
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

              {/* Right Thank You & Terms */}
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
      </div>
    </>
  );
}

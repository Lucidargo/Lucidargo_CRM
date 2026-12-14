import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Receipt,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Eye,
  Plus,
  ArrowRight,
  ChevronRight,
  Wallet,
  Clock,
  IndianRupee,
  BarChart3,
  PieChart as PieIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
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
import { formatINR, formatCompactINR } from '../../utils/helpers';

const DEFAULT_BILLS = [
  {
    id: 'BILL-2026-001',
    billDate: '2026-10-20',
    clientName: 'Infinium Solutions',
    requirements: ['TELEMARKETING', 'WEBSITE'],
    billAmount: 45055,
    gstOption: 'With GST (+18%)',
    receivedPay: 8000,
    thirdParty: 4500,
    outsourcingCost: 4511,
    comments: 'Initial milestone received',
    staff: 'Rajesh',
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
    staff: 'Priya',
  },
  {
    id: 'BILL-2026-003',
    billDate: '2026-10-18',
    clientName: 'Pearl Fashions',
    requirements: ['FACEBOOK & INSTAGRAM', 'PHOTO SHOOT'],
    billAmount: 70000,
    gstOption: 'With GST (+18%)',
    receivedPay: 82600,
    thirdParty: 5000,
    outsourcingCost: 8500,
    comments: 'Festive campaign complete',
    staff: 'Rajesh',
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
    staff: 'Karthik',
  },
  {
    id: 'BILL-2026-005',
    billDate: '2026-10-14',
    clientName: 'Bright Dental Care',
    requirements: ['WEBSITE', 'DOMAIN PURCHASE'],
    billAmount: 28000,
    gstOption: 'With GST (+18%)',
    receivedPay: 33040,
    thirdParty: 1500,
    outsourcingCost: 3000,
    comments: 'Domain registration completed',
    staff: 'Rajesh',
  },
];

const MIX_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#7C3AED'];

export default function BillingDashboard() {
  const navigate = useNavigate();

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
    return DEFAULT_BILLS;
  });

  const [projections, setProjections] = useState(() => {
    try {
      const saved = localStorage.getItem('crm_projection_hub_records_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [monthFilter, setMonthFilter] = useState('');

  useEffect(() => {
    const handleFocus = () => {
      try {
        const savedBills = localStorage.getItem('crm_bills_hub_records_v2');
        if (savedBills) {
          const parsed = JSON.parse(savedBills);
          if (Array.isArray(parsed) && parsed.length > 0) setBills(parsed);
        }
        const savedProj = localStorage.getItem('crm_projection_hub_records_v1');
        if (savedProj) {
          const parsedP = JSON.parse(savedProj);
          if (Array.isArray(parsedP)) setProjections(parsedP);
        }
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const filteredBills = useMemo(() => {
    return bills.filter((b: any) => {
      if (fromDate && b.billDate < fromDate) return false;
      if (toDate && b.billDate > toDate) return false;
      if (monthFilter && !b.billDate?.startsWith(monthFilter)) return false;
      return true;
    });
  }, [bills, fromDate, toDate, monthFilter]);

  const metrics = useMemo(() => {
    let totalBillValue = 0;
    let billAmount = 0;
    let totalGst = 0;
    let receivedAmount = 0;
    let outstandingAmount = 0;
    let ourOutsourcingCost = 0;
    let thirdPartyCost = 0;
    let totalClientProfit = 0;

    filteredBills.forEach((b: any) => {
      const bAmt = Number(b.billAmount) || 0;
      const isGst = b.gstOption === 'With GST (+18%)';
      const gAmt = isGst ? Math.round(bAmt * 0.18) : 0;
      const tot = bAmt + gAmt;
      const rec = Number(b.receivedPay) || 0;
      const out = Math.max(0, tot - rec);
      const tp = Number(b.thirdParty) || 0;
      const outCost = Number(b.outsourcingCost) || 0;
      const profit = bAmt - tp - outCost;

      totalBillValue += tot;
      billAmount += bAmt;
      totalGst += gAmt;
      receivedAmount += rec;
      outstandingAmount += out;
      thirdPartyCost += tp;
      ourOutsourcingCost += outCost;
      totalClientProfit += profit;
    });

    const projectionTotal = projections.reduce((sum: number, p: any) => sum + (Number(p.billAmount) || 0), 0);
    const profitMargin = billAmount > 0 ? ((totalClientProfit / billAmount) * 100).toFixed(1) : '0.0';
    const outsourcingPct = billAmount > 0 ? ((ourOutsourcingCost / billAmount) * 100).toFixed(1) : '0.0';
    const thirdPartyPct = billAmount > 0 ? ((thirdPartyCost / billAmount) * 100).toFixed(1) : '0.0';

    return {
      totalBillValue,
      billAmount,
      totalGst,
      receivedAmount,
      outstandingAmount,
      ourOutsourcingCost,
      thirdPartyCost,
      totalClientProfit,
      projectionTotal,
      profitMargin,
      outsourcingPct,
      thirdPartyPct,
    };
  }, [filteredBills, projections]);

  const chartData = useMemo(() => {
    const byDate: Record<string, { label: string; client: string; billed: number; received: number }> = {};
    const sorted = [...filteredBills].sort((a: any, b: any) =>
      String(a.billDate || '').localeCompare(String(b.billDate || ''))
    );

    sorted.forEach((b: any) => {
      const bAmt = Number(b.billAmount) || 0;
      const gAmt = b.gstOption === 'With GST (+18%)' ? Math.round(bAmt * 0.18) : 0;
      const tot = bAmt + gAmt;
      const rec = Number(b.receivedPay) || 0;
      const key = b.billDate || b.id;
      const label = b.billDate ? b.billDate.slice(5) : b.id;
      if (!byDate[key]) {
        byDate[key] = { label, client: b.clientName || b.id, billed: tot, received: rec };
      } else {
        byDate[key].billed += tot;
        byDate[key].received += rec;
        byDate[key].client = `${byDate[key].client} + ${b.clientName || b.id}`;
      }
    });

    const points = Object.values(byDate);
    // Ensure a smooth multi-point animated wave even when only 1-2 bill dates exist
    if (points.length === 0) return [];
    if (points.length < 5) {
      const anchorDate = sorted[0]?.billDate ? new Date(sorted[0].billDate) : new Date();
      const last = points[points.length - 1];
      const needed = 6 - points.length;
      const padPoints: Array<{ label: string; client: string; billed: number; received: number }> = [];
      for (let i = needed; i >= 1; i--) {
        const d = new Date(anchorDate);
        d.setDate(d.getDate() - i * 3);
        const factor = Math.max(0.15, (needed - i + 1) / (needed + 1.5));
        padPoints.push({
          label: d.toISOString().slice(5, 10),
          client: 'Previous Cycle',
          billed: Math.round(last.billed * factor * 0.65),
          received: Math.round(last.received * factor * 0.8),
        });
      }
      return [...padPoints, ...points];
    }
    return points;
  }, [filteredBills]);

  const donutData = useMemo(() => {
    const items = [
      { name: 'Net Profit', value: Math.max(0, metrics.totalClientProfit) },
      { name: '18% GST Tax', value: Math.max(0, metrics.totalGst) },
      { name: 'Outsourcing', value: Math.max(0, metrics.ourOutsourcingCost) },
      { name: 'Third Party', value: Math.max(0, metrics.thirdPartyCost) },
    ];
    return items.filter((i) => i.value > 0);
  }, [metrics]);

  const donutTotal = donutData.reduce((s, d) => s + d.value, 0);

  const pendingFollowUps = useMemo(() => {
    return filteredBills
      .map((b: any) => {
        const bAmt = Number(b.billAmount) || 0;
        const gAmt = b.gstOption === 'With GST (+18%)' ? Math.round(bAmt * 0.18) : 0;
        const tot = bAmt + gAmt;
        const rec = Number(b.receivedPay) || 0;
        const out = Math.max(0, tot - rec);
        return { ...b, outstanding: out, total: tot };
      })
      .sort((a: any, b: any) => b.outstanding - a.outstanding)
      .slice(0, 4);
  }, [filteredBills]);

  const handleClearFilters = () => {
    setFromDate('');
    setToDate('');
    setMonthFilter('');
  };

  return (
    <div className="space-y-5 select-none font-sans pb-8">
      {/* Top Header matching Screenshot 2 */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#1E1B4B] tracking-tight flex items-center gap-2">
            <span>Billing Dashboard</span>
            <span role="img" aria-label="wave">👋</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            Here&apos;s what&apos;s happening with your invoices, collections and tax records today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center bg-white border border-[#EAEEF6] rounded-[5px] px-3 h-10 gap-2 shadow-2xs">
            <Calendar className="h-3.5 w-3.5 text-[#6D28D9] shrink-0" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              aria-label="From date"
            />
            <span className="text-slate-300 font-bold">→</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              aria-label="To date"
            />
          </div>

          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="h-10 pl-3 pr-7 bg-white hover:bg-[#F5F3FF] border border-[#EAEEF6] rounded-[5px] text-[#1E1B4B] font-bold text-xs focus:outline-none focus:border-[#6D28D9] shadow-2xs cursor-pointer"
            aria-label="Filter month"
          >
            <option value="">All Months</option>
            <option value="2026-10">October 2026</option>
            <option value="2026-09">September 2026</option>
            <option value="2026-08">August 2026</option>
            <option value="2026-07">July 2026</option>
          </select>

          {(fromDate || toDate || monthFilter) && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="h-10 px-3 bg-white hover:bg-rose-50 border border-[#EAEEF6] hover:border-rose-200 text-slate-600 hover:text-rose-600 text-xs font-bold rounded-[5px] transition cursor-pointer"
            >
              Clear
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/billing/build-invoice')}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[5px] bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] hover:opacity-95 text-white text-xs font-bold shadow-md shadow-violet-500/20 transition active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.4]" />
            <span>New Invoice</span>
          </button>
        </div>
      </div>

      {/* Row 1: 5 Pastel Gradient KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          label="Total Bill Value"
          value={formatCompactINR(metrics.totalBillValue)}
          icon={Receipt}
          delta={12}
          hint={`${filteredBills.length} bills`}
          tone="blue"
          to="/billing/bill-log"
          delayMs={0}
          sparkline={[28, 35, 32, 46, 42, 58, 52, 65]}
        />
        <KpiCard
          label="Bill Amount"
          value={formatCompactINR(metrics.billAmount)}
          icon={IndianRupee}
          hint="net taxable"
          tone="violet"
          to="/billing/revenue-reports"
          delayMs={50}
          sparkline={[22, 28, 25, 36, 33, 45, 42, 52]}
        />
        <KpiCard
          label="Received"
          value={formatCompactINR(metrics.receivedAmount)}
          icon={CheckCircle2}
          delta={18}
          hint="credited"
          tone="emerald"
          to="/billing/bill-log"
          delayMs={100}
          sparkline={[15, 22, 19, 30, 34, 41, 48, 54]}
        />
        <KpiCard
          label="Outstanding"
          value={formatCompactINR(metrics.outstandingAmount)}
          icon={Clock}
          hint="pending dues"
          tone="amber"
          to="/billing/bill-log"
          delayMs={150}
          sparkline={[24, 21, 26, 19, 22, 17, 15, 13]}
        />
        <KpiCard
          label="Client Profit"
          value={formatCompactINR(metrics.totalClientProfit)}
          icon={TrendingUp}
          delta={Number(metrics.profitMargin)}
          hint="net margin"
          tone="rose"
          to="/billing/revenue-reports"
          delayMs={200}
          sparkline={[18, 25, 22, 34, 31, 44, 40, 56]}
        />
      </div>

      {/* Row 2: Spline AreaChart + Donut Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section
          style={{ animationDelay: '140ms' }}
          className="card animate-fade-up lg:col-span-2 bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[5px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
                <BarChart3 className="h-4 w-4 stroke-[2.2]" />
              </span>
              <div>
                <h2 className="text-[15px] font-bold text-[#1E1B4B]">Billings vs Collections</h2>
                <p className="text-[11px] text-slate-400 font-medium">Real-time invoice &amp; payment trend</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                Billed (Incl. GST)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#7C3AED]" />
                Received Pay
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                key={`billing-chart-${chartData.length}-${metrics.totalBillValue}`}
                data={chartData}
                margin={{ left: -12, right: 10, top: 10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="billBilledGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#4F46E5" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="billRecBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#A855F7" stopOpacity={0.55} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#EEF1F7" strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94A3B8', fontWeight: 500 }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#94A3B8', fontWeight: 500 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(109, 40, 217, 0.05)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div className="bg-white/95 backdrop-blur-md border border-[#EAEEF6] rounded-[5px] px-3.5 py-2.5 shadow-xl text-xs">
                        <p className="font-bold text-[#1E1B4B] mb-1.5">{row.client} ({row.label})</p>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-500">Billed:</span>
                            <span className="font-extrabold text-[#4F46E5] tabular-nums">{formatINR(row.billed)}</span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-500">Received:</span>
                            <span className="font-extrabold text-[#7C3AED] tabular-nums">{formatINR(row.received)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="received"
                  fill="url(#billRecBarGrad)"
                  radius={[5, 5, 0, 0]}
                  barSize={22}
                  isAnimationActive={true}
                  animationDuration={1100}
                  animationEasing="ease-out"
                />
                <Area
                  type="monotone"
                  dataKey="billed"
                  stroke="#4F46E5"
                  strokeWidth={2.8}
                  fill="url(#billBilledGrad)"
                  dot={{ r: 3.5, fill: '#fff', stroke: '#4F46E5', strokeWidth: 2 }}
                  activeDot={{ r: 5.5, fill: '#4F46E5', stroke: '#fff', strokeWidth: 2 }}
                  isAnimationActive={true}
                  animationDuration={1400}
                  animationEasing="ease-out"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section
          style={{ animationDelay: '180ms' }}
          className="card animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300 flex flex-col justify-between"
        >
          <div className="flex items-center gap-2.5 mb-3">
            <span className="w-8 h-8 rounded-[5px] bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center">
              <PieIcon className="h-4 w-4 stroke-[2.2]" />
            </span>
            <h2 className="text-[15px] font-bold text-[#1E1B4B]">Financial Composition</h2>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 my-auto">
            <div className="relative w-44 h-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} dataKey="value" innerRadius={52} outerRadius={76} paddingAngle={3} stroke="none">
                    {donutData.map((d, i) => (
                      <Cell key={d.name} fill={MIX_COLORS[i % MIX_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: any) => formatINR(Number(val))} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 grid place-items-center pointer-events-none">
                <div className="text-center">
                  <p className="text-lg font-extrabold text-[#1E1B4B] leading-none tabular-nums">
                    {formatCompactINR(donutTotal)}
                  </p>
                  <p className="text-[10.5px] font-semibold text-slate-400 mt-1">Allocated</p>
                </div>
              </div>
            </div>

            <ul className="w-full flex-1 space-y-2.5 text-xs">
              {donutData.map((d, i) => {
                const pct = donutTotal > 0 ? ((d.value / donutTotal) * 100).toFixed(1) : '0.0';
                return (
                  <li key={d.name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: MIX_COLORS[i % MIX_COLORS.length] }} />
                    <span className="font-medium text-slate-700 truncate">{d.name}</span>
                    <span className="ml-auto font-bold text-[#1E1B4B] tabular-nums">{pct}%</span>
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
          onClick={() => navigate('/billing/view-invoice')}
          style={{ animationDelay: '200ms' }}
          className="stats-box animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-[5px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shrink-0">
              <Receipt className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-slate-500">Overall 18% GST</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{formatINR(metrics.totalGst)}</p>
              <p className="text-[10.5px] text-slate-400 font-medium truncate">Collected for remittance</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-[#F8FAFC] group-hover:bg-[#EEF2FF] text-slate-400 group-hover:text-[#4F46E5] flex items-center justify-center shrink-0 transition">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>

        <div
          onClick={() => navigate('/billing/bill-log')}
          style={{ animationDelay: '240ms' }}
          className="stats-box pastel-emerald animate-fade-up bg-gradient-to-br from-[#EEFCF4] to-[#DDF5E8] border border-[#C5EED7] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="pastel-icon w-11 h-11 rounded-[5px] bg-[#C8F3DB] text-[#059669] flex items-center justify-center shrink-0 font-black text-lg">
              ₹
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-emerald-700">Total Bill Value</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{formatINR(metrics.totalBillValue)}</p>
              <p className="text-[10.5px] text-emerald-700/80 font-medium truncate">Across {filteredBills.length} active bills</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-white/80 text-emerald-600 flex items-center justify-center shrink-0">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>

        <div
          onClick={() => navigate('/billing/bill-log')}
          style={{ animationDelay: '280ms' }}
          className="stats-box pastel-amber animate-fade-up bg-gradient-to-br from-[#FFF9EB] to-[#FDEFC8] border border-[#FCE1A6] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="pastel-icon w-11 h-11 rounded-[5px] bg-[#FDE6B0] text-[#D97706] flex items-center justify-center shrink-0">
              <Wallet className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-amber-800">Outstanding Amount</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{formatINR(metrics.outstandingAmount)}</p>
              <p className="text-[10.5px] text-amber-700/80 font-medium truncate">Pending from clients</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-white/80 text-amber-600 flex items-center justify-center shrink-0">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>

        <div
          onClick={() => navigate('/billing/projection-log')}
          style={{ animationDelay: '320ms' }}
          className="stats-box pastel-violet animate-fade-up bg-gradient-to-br from-[#F6F2FF] to-[#EAE0FF] border border-[#D9CAFD] rounded-[5px] p-4 shadow-card flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="pastel-icon w-11 h-11 rounded-[5px] bg-[#E3D3FF] text-[#6D28D9] flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#5B21B6]">Projection Hub Total</p>
              <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">{formatINR(metrics.projectionTotal)}</p>
              <p className="text-[10.5px] text-[#6D28D9]/80 font-medium truncate">Upcoming forecasted flow</p>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-white/80 text-[#6D28D9] flex items-center justify-center shrink-0">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Row 4: 3-Panel Bottom Grid matching Screenshot 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Panel 1: Recent Invoices & Bills */}
        <section
          style={{ animationDelay: '240ms' }}
          className="card animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[5px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
                <Receipt className="h-4 w-4" />
              </span>
              <h2 className="text-[15px] font-bold text-[#1E1B4B]">Recent Invoices &amp; Bills</h2>
            </div>
            <Link
              to="/billing/bill-log"
              className="text-xs font-bold text-[#6D28D9] hover:text-[#4F46E5] inline-flex items-center gap-1 transition"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EEF1F7] text-slate-400 font-bold text-[10.5px] uppercase tracking-wider">
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 px-1.5">Client</th>
                  <th className="py-2 px-1.5 text-right">Amount</th>
                  <th className="py-2 px-1.5 text-center">Status</th>
                  <th className="py-2 pl-1 text-center">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F4FA] font-medium">
                {filteredBills.slice(0, 5).map((b: any) => {
                  const bAmt = Number(b.billAmount) || 0;
                  const gAmt = b.gstOption === 'With GST (+18%)' ? Math.round(bAmt * 0.18) : 0;
                  const tot = bAmt + gAmt;
                  const rec = Number(b.receivedPay) || 0;
                  const out = Math.max(0, tot - rec);
                  const status = out === 0 ? 'Paid' : rec > 0 ? 'Pending' : 'Overdue';

                  return (
                    <tr key={b.id} className="hover:bg-[#F8F7FF] transition">
                      <td className="py-2.5 pr-2 font-bold text-[#4F46E5] whitespace-nowrap">{b.id.replace('BILL-2026-', 'INV-')}</td>
                      <td className="py-2.5 px-1.5 font-bold text-[#1E1B4B] truncate max-w-[110px]">{b.clientName || '—'}</td>
                      <td className="py-2.5 px-1.5 text-right font-extrabold text-[#1E1B4B] tabular-nums">
                        {formatINR(tot)}
                      </td>
                      <td className="py-2.5 px-1.5 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-[5px] text-[10px] font-bold ${
                            status === 'Paid'
                              ? 'bg-emerald-50 text-emerald-700'
                              : status === 'Pending'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-2.5 pl-1 text-center">
                        <button
                          type="button"
                          onClick={() => window.open(`/billing/invoice-preview?id=${encodeURIComponent(b.id)}`, '_blank')}
                          className="p-1 rounded-[5px] text-slate-400 hover:text-[#6D28D9] hover:bg-[#F5F3FF] transition cursor-pointer"
                          title="View Official Lucidargo Invoice"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Panel 2: Cost Analysis & Profit Margins (Exact Screenshot 2 Center Bottom Panel) */}
        <section
          style={{ animationDelay: '280ms' }}
          className="card animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300 space-y-3 flex flex-col justify-between"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[5px] bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
              <BarChart3 className="h-4 w-4" />
            </span>
            <h2 className="text-[15px] font-bold text-[#1E1B4B]">Cost Analysis &amp; Profit Margins</h2>
          </div>

          <div className="space-y-3 flex-1 flex flex-col justify-center">
            <div className="stats-box p-3.5 rounded-[5px] border border-[#EAEEF6] bg-[#F8FAFC] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1E1B4B]">Our Outsourcing Cost</p>
                <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">
                  {formatINR(metrics.ourOutsourcingCost)}
                </p>
                <p className="text-[11px] text-slate-400 font-medium">Vendor &amp; specialist deliverables</p>
              </div>
              <span className="px-2.5 py-1 rounded-[5px] bg-blue-100 text-[#2563EB] text-xs font-extrabold tabular-nums">
                {metrics.outsourcingPct}%
              </span>
            </div>

            <div className="stats-box p-3.5 rounded-[5px] border border-[#EAEEF6] bg-[#F8FAFC] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1E1B4B]">Third Party Cost</p>
                <p className="text-xl font-extrabold text-[#1E1B4B] tabular-nums mt-0.5">
                  {formatINR(metrics.thirdPartyCost)}
                </p>
                <p className="text-[11px] text-slate-400 font-medium">External tools, ads &amp; servers</p>
              </div>
              <span className="px-2.5 py-1 rounded-[5px] bg-violet-100 text-[#6D28D9] text-xs font-extrabold tabular-nums">
                {metrics.thirdPartyPct}%
              </span>
            </div>

            <div className="stats-box pastel-emerald p-4 rounded-[5px] border border-emerald-200 bg-gradient-to-br from-[#ECFDF5] to-[#D1FAE5]/70 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-emerald-900">Calculated Profit Range</p>
                <p className="text-2xl font-black text-emerald-700 tabular-nums mt-0.5">
                  {formatINR(metrics.totalClientProfit)}
                </p>
                <p className="text-[11px] text-emerald-700/80 font-semibold">Net retainable commercial profit</p>
              </div>
              <span className="px-3 py-1 rounded-[5px] bg-emerald-600 text-white text-xs font-extrabold tabular-nums shadow-xs">
                {metrics.profitMargin}%
              </span>
            </div>
          </div>
        </section>

        {/* Panel 3: Payment Follow-ups Due (Exact Screenshot 2 Right Bottom Panel) */}
        <section
          style={{ animationDelay: '320ms' }}
          className="card animate-fade-up bg-white border border-[#EAEEF6] rounded-[5px] p-5 shadow-card hover:shadow-md transition-shadow duration-300 flex flex-col"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[5px] bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <Clock className="h-4 w-4" />
              </span>
              <h2 className="text-[15px] font-bold text-[#1E1B4B]">Collection Follow-ups</h2>
            </div>
            <Link
              to="/billing/bill-log"
              className="text-xs font-bold text-[#6D28D9] hover:text-[#4F46E5] inline-flex items-center gap-1 transition"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="divide-y divide-[#F1F4FA] flex-1">
            {pendingFollowUps.map((item: any) => (
              <li
                key={item.id}
                onClick={() => navigate('/billing/bill-log')}
                className="flex items-center gap-3 py-3 cursor-pointer hover:bg-[#F8FAFC] -mx-2 px-2 rounded-[5px] transition"
              >
                <Avatar name={item.clientName || 'Client'} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#1E1B4B] truncate">{item.clientName || 'Client'}</p>
                  <p className="text-[11px] text-slate-400 truncate font-medium">
                    {item.outstanding > 0 ? `Due ${formatINR(item.outstanding)}` : 'Payment settled'}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-[5px] text-[10px] font-bold shrink-0 ${
                    item.outstanding > 0 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {item.outstanding > 0 ? 'Pending' : 'Paid'}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

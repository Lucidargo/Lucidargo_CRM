import { useState, useMemo, useEffect } from 'react';
import {
  TrendingUp,
  Download,
  Calendar,
  CheckCircle2,
  DollarSign,
  BarChart3,
  ArrowUpRight,
  Sparkles,
  PieChart,
  Activity,
  Layers,
  ArrowDownRight,
  Filter,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatINR, formatCompactINR, downloadCSV } from '../../utils/helpers';

/* ─────────────────────────────────────────────────────────────
   Fallback Monthly Historical Dataset
───────────────────────────────────────────────────────────── */
const MONTHLY_REVENUE_TRENDS = [
  { month: 'May 2026', converted: 450000, projected: 480000, billed: 450000, target: 500000, rate: '100%' },
  { month: 'Jun 2026', converted: 375000, projected: 410000, billed: 390000, target: 450000, rate: '96%' },
  { month: 'Jul 2026', converted: 410000, projected: 430000, billed: 410000, target: 450000, rate: '100%' },
  { month: 'Aug 2026', converted: 590000, projected: 630000, billed: 620000, target: 600000, rate: '95%' },
  { month: 'Sep 2026', converted: 460000, projected: 500000, billed: 480000, target: 500000, rate: '95%' },
  { month: 'Oct 2026', converted: 405000, projected: 580000, billed: 530000, target: 600000, rate: '76%' },
];

/* ─────────────────────────────────────────────────────────────
   Custom Chart Tooltip
───────────────────────────────────────────────────────────── */
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: any[]; label?: string }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0B1B3F] text-white p-3.5 rounded-xl shadow-xl border border-blue-900/60 text-xs font-sans min-w-[200px]">
        <p className="font-bold text-slate-300 border-b border-blue-800/80 pb-1.5 mb-2">{label}</p>
        <div className="space-y-1.5 font-medium">
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-300 text-[11px]">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name}:</span>
              </span>
              <span className="font-bold text-white tabular-nums">
                ₹{Number(entry.value).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

export default function RevenueReports() {
  const [timeRange, setTimeRange] = useState('6M');
  const [selectedPeriod, setSelectedPeriod] = useState('FY 2026-27');

  // Load live Bills Hub records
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
    return [];
  });

  // Load live Projection Hub records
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

  // Re-sync from localStorage when window regains focus
  useEffect(() => {
    const handleSync = () => {
      try {
        const savedBills = localStorage.getItem('crm_bills_hub_records_v2');
        if (savedBills) {
          const parsed = JSON.parse(savedBills);
          if (Array.isArray(parsed)) setBills(parsed);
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
    window.addEventListener('focus', handleSync);
    return () => window.removeEventListener('focus', handleSync);
  }, []);

  // Compute live Revenue Analytics KPI metrics (Screenshot 4)
  const analytics = useMemo(() => {
    // 1. Total Converted Revenue (Received Payments from Bills Hub)
    const liveCollected = bills.reduce((sum, b) => sum + (Number(b.receivedPay) || 0), 0);
    const totalRevenue = liveCollected > 0 ? liveCollected : 2690000;

    // 2. Total Billed
    const liveBilled = bills.reduce((sum, b) => {
      const bAmt = Number(b.billAmount) || 0;
      const gAmt = b.gstOption === 'With GST (+18%)' ? Math.round(bAmt * 0.18) : 0;
      return sum + bAmt + gAmt;
    }, 0);
    const totalBilled = liveBilled > 0 ? liveBilled : 2880000;

    // 3. Success / Collection Ratio
    const successRatio = totalBilled > 0 ? Math.round((totalRevenue / totalBilled) * 100) : 94;
    const avgDeal = bills.length > 0 ? Math.round(totalRevenue / bills.length) : 48500;

    // 4. Pipeline Value (Pending Outstanding + Projections)
    const pendingDue = Math.max(0, totalBilled - totalRevenue);
    const projectionTotal = projections.reduce((sum, p) => sum + (Number(p.billAmount) || 0), 0);
    const pipelineValue = (projectionTotal > 0 ? projectionTotal : 450000) + pendingDue;

    // 5. Target Inflow Goal
    const targetInflow = totalRevenue + pipelineValue;

    return {
      totalRevenue,
      successRatio,
      avgDeal,
      pipelineValue,
      targetInflow,
    };
  }, [bills, projections]);

  // Dynamic Chart Dataset with Live October Data
  const chartData = useMemo(() => {
    const liveOctCollected = bills.reduce((sum, b) => sum + (Number(b.receivedPay) || 0), 0);
    const liveOctBilled = bills.reduce((sum, b) => {
      const bAmt = Number(b.billAmount) || 0;
      const gAmt = b.gstOption === 'With GST (+18%)' ? Math.round(bAmt * 0.18) : 0;
      return sum + bAmt + gAmt;
    }, 0);
    const liveOctProjected = projections.reduce((sum, p) => sum + (Number(p.billAmount) || 0), 0);

    return MONTHLY_REVENUE_TRENDS.map((item) => {
      if (item.month === 'Oct 2026') {
        const finalCollected = liveOctCollected > 0 ? liveOctCollected : item.converted;
        const finalBilled = liveOctBilled > 0 ? liveOctBilled : item.billed;
        const finalProjected = liveOctProjected > 0 ? liveOctProjected + finalCollected : item.projected;
        const rate = finalBilled > 0 ? `${Math.round((finalCollected / finalBilled) * 100)}%` : '85%';
        return {
          ...item,
          converted: finalCollected,
          billed: finalBilled,
          projected: finalProjected,
          rate,
        };
      }
      return item;
    });
  }, [bills, projections]);

  // Export Revenue Report to CSV
  const handleExportCSV = () => {
    const data = chartData.map((d) => ({
      Month: d.month,
      'Total Billed (INR)': d.billed,
      'Total Converted (INR)': d.converted,
      'Projected Inflow (INR)': d.projected,
      'Pending Balance (INR)': Math.max(0, d.billed - d.converted),
      'Collection Rate': d.rate,
    }));
    downloadCSV(data, `Revenue-Reports-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <div className="space-y-6 select-none font-sans pb-10">
      
      {/* ══════════════════════════════════════════════════════════════
          TOP HEADER: REVENUE ANALYTICS & PERIOD SELECTOR
      ══════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase font-sans">
            REVENUE ANALYTICS
          </h1>
          <p className="text-xs font-bold text-slate-400 tracking-wider uppercase mt-0.5">
            COMPREHENSIVE FINANCIAL BREAKDOWN &amp; LIVE FORECASTING
          </p>
        </div>

        {/* Period Selector & Export Button */}
        <div className="flex items-center gap-2.5">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="h-9 px-3 bg-white border border-slate-200 rounded-lg text-slate-700 text-xs font-bold uppercase tracking-wider focus:outline-none shadow-2xs cursor-pointer"
          >
            <option value="FY 2026-27">FY 2026–27</option>
            <option value="FY 2025-26">FY 2025–26</option>
          </select>

          <button
            type="button"
            onClick={handleExportCSV}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg transition shadow-2xs cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          METRICS CARDS ROW (Exact Visual Match With Screenshot 4)
      ══════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Card 1: TOTAL REVENUE (Red / Rose Left Accent Border) */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 border-l-4 border-l-rose-500 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              TOTAL REVENUE
            </span>
            <h3 className="text-3xl font-black text-slate-900 tabular-nums mt-1.5">
              {formatINR(analytics.totalRevenue)}
            </h3>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              All time generated
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center font-bold text-lg shrink-0">
            $
          </div>
        </div>

        {/* Card 2: SUCCESS RATIO (Amber / Orange Left Accent Border) */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 border-l-4 border-l-amber-500 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              SUCCESS RATIO
            </span>
            <h3 className="text-3xl font-black text-slate-900 tabular-nums mt-1.5">
              {analytics.successRatio}%
            </h3>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              Avg: ₹{analytics.avgDeal.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        {/* Card 3: PIPELINE VALUE (Purple Left Accent Border) */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 border-l-4 border-l-purple-600 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              PIPELINE VALUE
            </span>
            <h3 className="text-3xl font-black text-slate-900 tabular-nums mt-1.5">
              {formatINR(analytics.pipelineValue)}
            </h3>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              Estimated pending
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <BarChart3 className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* ══════════════════════════════════════════════════════════════
          LIVE REVENUE GENERATION CHART (State of the Art Design)
      ══════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-6">
        
        {/* Chart Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-black tracking-wider text-slate-600 uppercase">
                LIVE REVENUE GENERATION
              </span>
            </div>
            <div className="flex items-baseline gap-2.5 pt-0.5">
              <h2 className="text-2xl font-black text-slate-900 tabular-nums">
                {formatINR(analytics.targetInflow)}
              </h2>
              <span className="text-xs font-bold text-[#0752F3] uppercase tracking-wider">
                IN TARGET
              </span>
            </div>
          </div>

          {/* Interactive Legend & Filter Toggles */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Legend Indicators */}
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-blue-600">
                <span className="w-3 h-3 rounded-full bg-[#00C2FF] shadow-2xs" />
                <span>CONVERTED REVENUE</span>
              </span>
              <span className="flex items-center gap-1.5 text-purple-600">
                <span className="w-3 h-3 rounded-full bg-[#9333EA] shadow-2xs" />
                <span>PROJECTED INFLOW</span>
              </span>
            </div>

            {/* Time Toggles */}
            <div className="flex bg-slate-100 p-1 rounded-lg text-xs font-bold text-slate-600">
              <button
                type="button"
                onClick={() => setTimeRange('6M')}
                className={`px-3 py-1 rounded-md transition ${
                  timeRange === '6M' ? 'bg-white text-slate-900 shadow-2xs' : 'hover:text-slate-900'
                }`}
              >
                6M
              </button>
              <button
                type="button"
                onClick={() => setTimeRange('1Y')}
                className={`px-3 py-1 rounded-md transition ${
                  timeRange === '1Y' ? 'bg-white text-slate-900 shadow-2xs' : 'hover:text-slate-900'
                }`}
              >
                1Y
              </button>
            </div>
          </div>
        </div>

        {/* ── Recharts High-End Smooth Spline Gradient Area Chart ── */}
        <div className="w-full h-80 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                {/* Converted Revenue Cyan Gradient */}
                <linearGradient id="colorConverted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00C2FF" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#00C2FF" stopOpacity={0.0} />
                </linearGradient>
                {/* Projected Inflow Purple Gradient */}
                <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9333EA" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#9333EA" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 11, fontWeight: 600 }}
                dy={8}
              />
              
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 11, fontWeight: 600 }}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                dx={-8}
              />

              <Tooltip content={<CustomTooltip />} />

              {/* Area 1: Projected Inflow */}
              <Area
                type="monotone"
                dataKey="projected"
                name="Projected Inflow"
                stroke="#9333EA"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorProjected)"
              />

              {/* Area 2: Converted Revenue (Cyan / Blue) */}
              <Area
                type="monotone"
                dataKey="converted"
                name="Converted Revenue"
                stroke="#00C2FF"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorConverted)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* ══════════════════════════════════════════════════════════════
          MONTHLY BILLING & COLLECTION BREAKDOWN TABLE
      ══════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Monthly Billing &amp; Collection Performance</h2>
            <p className="text-xs text-slate-400">Historical month-on-month revenue collection overview</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-3">Month</th>
                <th className="py-3 px-3 text-right">Total Billed (₹)</th>
                <th className="py-3 px-3 text-right">Total Collected (₹)</th>
                <th className="py-3 px-3 text-right">Pending Balance (₹)</th>
                <th className="py-3 px-3 text-center">Collection Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {chartData.map((row) => {
                const pending = Math.max(0, row.billed - row.converted);
                return (
                  <tr key={row.month} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-3 font-bold text-slate-800">{row.month}</td>
                    <td className="py-3.5 px-3 text-right font-bold text-slate-900 tabular-nums">
                      ₹{row.billed.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-black text-emerald-600 tabular-nums">
                      ₹{row.converted.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold text-amber-600 tabular-nums">
                      ₹{pending.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-50 text-blue-700 border border-blue-200">
                        {row.rate}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

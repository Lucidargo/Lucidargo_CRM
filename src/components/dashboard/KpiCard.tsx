import React from 'react';
import { ChevronRight, TrendingDown, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cx } from '../../utils/helpers';

export type KpiTone = 'blue' | 'violet' | 'emerald' | 'amber' | 'rose';

export interface KpiCardProps {
  label: string;
  value: React.ReactNode;
  icon: any;
  delta?: number;
  hint?: string;
  tone?: KpiTone;
  to?: string;
  sparkline?: number[];
  delayMs?: number;
  className?: string;
}

const TONE_MAP: Record<
  KpiTone,
  {
    card: string;
    iconBox: string;
    stroke: string;
    fill: string;
  }
> = {
  blue: {
    card: 'kpi-tone-blue bg-gradient-to-br from-[#EEF6FF] via-[#E5F0FF] to-[#DCEBFF] border-[#C8DFFE]',
    iconBox: 'kpi-icon-box bg-[#CFE3FF] text-[#1D4ED8]',
    stroke: '#2563EB',
    fill: 'rgba(37, 99, 235, 0.16)',
  },
  violet: {
    card: 'kpi-tone-violet bg-gradient-to-br from-[#F6F2FF] via-[#EFEAFF] to-[#E8DFFF] border-[#DACBFE]',
    iconBox: 'kpi-icon-box bg-[#E4D4FF] text-[#6D28D9]',
    stroke: '#7C3AED',
    fill: 'rgba(124, 58, 237, 0.16)',
  },
  emerald: {
    card: 'kpi-tone-emerald bg-gradient-to-br from-[#EAFDF2] via-[#E1FAEC] to-[#D6F6E4] border-[#BBEED2]',
    iconBox: 'kpi-icon-box bg-[#C6F4DA] text-[#059669]',
    stroke: '#10B981',
    fill: 'rgba(16, 185, 129, 0.16)',
  },
  amber: {
    card: 'kpi-tone-amber bg-gradient-to-br from-[#FFF9EA] via-[#FEF3D5] to-[#FDEBC2] border-[#FCE0A2]',
    iconBox: 'kpi-icon-box bg-[#FDE5B0] text-[#D97706]',
    stroke: '#F59E0B',
    fill: 'rgba(245, 158, 11, 0.16)',
  },
  rose: {
    card: 'kpi-tone-rose bg-gradient-to-br from-[#FFF1F6] via-[#FFE7F0] to-[#FFDCE9] border-[#FBCBD9]',
    iconBox: 'kpi-icon-box bg-[#FFD4E3] text-[#E11D48]',
    stroke: '#F43F5E',
    fill: 'rgba(244, 63, 94, 0.16)',
  },
};

function inferTone(lbl: string): KpiTone {
  const l = (lbl || '').toLowerCase();
  if (l.includes('new') || l.includes('progress') || l.includes('bill amount') || l.includes('projection')) return 'violet';
  if (l.includes('converted') || l.includes('won') || l.includes('live') || l.includes('received') || l.includes('profit')) return 'emerald';
  if (l.includes('rate') || l.includes('conversion') || l.includes('outstanding') || l.includes('readiness')) return 'amber';
  if (l.includes('revenue') || l.includes('renewal') || l.includes('health')) return 'rose';
  return 'blue';
}

function buildSparklinePaths(points: number[]) {
  const w = 78;
  const h = 24;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const coords = points.map((p, i) => {
    const x = (i / Math.max(1, points.length - 1)) * w;
    const y = h - 3 - ((p - min) / span) * (h - 6);
    return [x, y];
  });
  let d = `M ${coords[0][0]} ${coords[0][1]}`;
  for (let i = 1; i < coords.length; i++) {
    const [x0, y0] = coords[i - 1];
    const [x1, y1] = coords[i];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  const area = `${d} L ${w} ${h} L 0 ${h} Z`;
  return { line: d, area };
}

export default function KpiCard({
  label,
  value,
  icon: Icon,
  delta,
  hint,
  tone,
  to,
  sparkline,
  delayMs = 0,
  className,
}: KpiCardProps) {
  const navigate = useNavigate();
  const resolvedTone = tone || inferTone(label);
  const theme = TONE_MAP[resolvedTone];
  const pts = sparkline && sparkline.length >= 2 ? sparkline : [4, 8, 5, 11, 7, 13, 10, 15];
  const paths = buildSparklinePaths(pts);

  return (
    <div
      onClick={to ? () => navigate(to) : undefined}
      style={{ animationDelay: `${delayMs}ms` }}
      className={cx(
        'stats-box kpi-card animate-fade-up relative overflow-hidden border rounded-[5px] p-4 transition-all duration-300 group flex flex-col justify-between min-h-[136px]',
        'shadow-[0_3px_14px_-3px_rgba(30,27,75,0.06)] hover:shadow-[0_12px_26px_-6px_rgba(109,40,217,0.18)] hover:-translate-y-1',
        theme.card,
        to && 'cursor-pointer',
        className
      )}
    >
      {/* Top Row: Icon + Full Non-Truncated Label + Chevron */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className={cx('h-8 w-8 shrink-0 rounded-[5px] flex items-center justify-center shadow-2xs transition-transform duration-300 group-hover:scale-110', theme.iconBox)}>
            <Icon className="h-4 w-4 stroke-[2.2]" />
          </div>
          <span className="kpi-label text-[10.5px] font-extrabold text-slate-600 uppercase tracking-wider leading-tight">
            {label}
          </span>
        </div>
        <span className="kpi-chevron w-5 h-5 rounded-full bg-white/80 text-slate-400 group-hover:text-[#6D28D9] group-hover:bg-white group-hover:translate-x-0.5 flex items-center justify-center shrink-0 transition-all duration-200 shadow-2xs">
          <ChevronRight className="h-3 w-3" />
        </span>
      </div>

      {/* Main Value */}
      <div className="my-2">
        <div className="kpi-value text-2xl sm:text-[26px] font-extrabold text-[#1E1B4B] tracking-tight tabular-nums leading-none">
          {value}
        </div>
      </div>

      {/* Bottom Row: Trend Badge + Hint + Animated Sparkline */}
      <div className="flex items-end justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          {delta !== undefined && (
            <span
              className={cx(
                'inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded-[5px] shrink-0',
                delta >= 0
                  ? 'kpi-delta-pos bg-emerald-100/90 text-emerald-700'
                  : 'kpi-delta-neg bg-rose-100/90 text-rose-700'
              )}
            >
              {delta >= 0 ? (
                <TrendingUp className="h-2.5 w-2.5 stroke-[2.5]" />
              ) : (
                <TrendingDown className="h-2.5 w-2.5 stroke-[2.5]" />
              )}
              <span>{delta >= 0 ? `+${Math.abs(delta)}%` : `-${Math.abs(delta)}%`}</span>
            </span>
          )}
          {hint && (
            <span className="text-[11px] font-semibold text-slate-500 truncate">
              {hint}
            </span>
          )}
        </div>

        <svg width="78" height="24" viewBox="0 0 78 24" className="shrink-0 overflow-visible">
          <path d={paths.area} fill={theme.fill} />
          <path d={paths.line} fill="none" stroke={theme.stroke} strokeWidth="2" strokeLinecap="round" className="animate-sparkline" />
        </svg>
      </div>
    </div>
  );
}

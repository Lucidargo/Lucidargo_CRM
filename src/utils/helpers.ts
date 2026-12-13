export const cx = (...c) => c.filter(Boolean).join(' ');

export const formatINR = (n = 0) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const formatCompactINR = (n = 0) => {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(1)}Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`;
  if (n >= 1e3) return `₹${(n / 1e3).toFixed(0)}K`;
  return `₹${n}`;
};

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const formatDateDMY = (d) => {
  if (!d) return '—';
  const date = new Date(d);
  if (isNaN(date.getTime())) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

export const formatDateTime = (d) => {
  if (!d) return { dateStr: '—', timeStr: '' };
  const date = new Date(d);
  if (isNaN(date.getTime())) return { dateStr: '—', timeStr: '' };
  const dateStr = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return { dateStr, timeStr };
};

export const getDaysDiff = (targetDate, fromDate = new Date()) => {
  if (!targetDate) return 0;
  const t = new Date(targetDate);
  const f = new Date(fromDate);
  t.setHours(0, 0, 0, 0);
  f.setHours(0, 0, 0, 0);
  const diffTime = t.getTime() - f.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const timeAgo = (d) => {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export const isSameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
export const sanitize = (v = '') => String(v).replace(/[<>]/g, '').trim();
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const normalizePhone = (v = '') => String(v).replace(/\D/g, '').slice(-10);

/** Auto lead-score: Hot / Warm / Cold */
export const scoreLead = (l) => {
  let pts = 0;
  if (l.value >= 100000) pts += 2; else if (l.value >= 30000) pts += 1;
  if (['Referral', 'Website Form', 'WhatsApp'].includes(l.source)) pts += 1;
  if (l.email && l.phone) pts += 1;
  if (['Qualified', 'Proposal'].includes(l.status)) pts += 1;
  return pts >= 4 ? 'Hot' : pts >= 2 ? 'Warm' : 'Cold';
};

export const downloadCSV = (arg1: any, arg2?: any, arg3?: string) => {
  let csv = '';
  let filename = 'export.csv';
  if (Array.isArray(arg1) && Array.isArray(arg2)) {
    const headers = arg1;
    const rows = arg2;
    filename = arg3 || 'export.csv';
    csv = [headers.join(','), ...rows.map((r: any[]) => r.join(','))].join('\n');
  } else if (Array.isArray(arg1)) {
    const rows = arg1;
    filename = (typeof arg2 === 'string' ? arg2 : 'export.csv');
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    csv = [headers.join(','), ...rows.map((r: any) => headers.map((h: string) => esc(r[h])).join(','))].join('\n');
  }
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
};

/** Minimal CSV parser (handles quoted fields) */
export const parseCSV = (text) => {
  const rows = []; let row = []; let cur = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cur); rows.push(row); row = []; cur = '';
    } else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const [headers = [], ...body] = rows.filter((r) => r.some((x) => x.trim()));
  const hs = headers.map((h) => h.trim());
  return { headers: hs, rows: body.map((r) => Object.fromEntries(hs.map((h, i) => [h, (r[i] ?? '').trim()]))) };
};

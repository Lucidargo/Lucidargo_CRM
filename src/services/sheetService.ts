import { SYNC_HISTORY } from '../data/mockLeads';
import { CRM_FIELDS } from '../utils/constants';
import { isEmail, normalizePhone } from '../utils/helpers';

const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms));

/** Extract the spreadsheet ID from a Google Sheets URL (or accept a raw ID) */
export const extractSheetId = (v = '') => v.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1] || (/^[a-zA-Z0-9-_]{20,}$/.test(v.trim()) ? v.trim() : null);

/** Guess which sheet column maps to which CRM field */
export const autoMap = (headers) => {
  const map = {};
  CRM_FIELDS.forEach((f) => {
    const hit = headers.find((h) => f.aliases.includes(h.toLowerCase().trim()));
    if (hit) map[f.key] = hit;
  });
  return map;
};

/** Analyse parsed sheet rows using the column mapping */
export const analyzeRows = (rows, map) => {
  const get = (r, k) => (map[k] ? r[map[k]] : '');
  const seen = new Set(); let duplicates = 0; let missingEmail = 0; let missingPhone = 0; let invalidEmail = 0;
  const count = (k) => rows.reduce((a, r) => { const v = get(r, k) || 'Unknown'; a[v] = (a[v] || 0) + 1; return a; }, {});
  rows.forEach((r) => {
    const e = get(r, 'email').toLowerCase(); const p = normalizePhone(get(r, 'phone'));
    const key = e || p;
    if (key && seen.has(key)) duplicates++; else if (key) seen.add(key);
    if (!e) missingEmail++; else if (!isEmail(e)) invalidEmail++;
    if (!p) missingPhone++;
  });
  const byMonth = rows.reduce((a, r) => {
    const d = new Date(get(r, 'createdAt')); if (isNaN(d.getTime())) return a;
    const k = d.toLocaleString('en-IN', { month: 'short', year: '2-digit' }); a[k] = (a[k] || 0) + 1; return a;
  }, {});
  return {
    total: rows.length, duplicates, missingEmail, missingPhone, invalidEmail,
    clean: rows.length - duplicates,
    bySource: Object.entries(count('source')).map(([name, value]) => ({ name, value })),
    byStatus: Object.entries(count('status')).map(([name, value]) => ({ name, value })),
    trend: Object.entries(byMonth).map(([name, value]) => ({ name, value })),
  };
};

/** Convert sheet rows into CRM leads using the mapping (skips duplicates) */
export const rowsToLeads = (rows, map, existing = []) => {
  const known = new Set(existing.flatMap((l) => [l.email?.toLowerCase(), normalizePhone(l.phone)]).filter(Boolean));
  const out = [];
  rows.forEach((r) => {
    const g = (k) => (map[k] ? r[map[k]] : '');
    const email = g('email').toLowerCase(); const phone = normalizePhone(g('phone'));
    if (!g('name') || (email && known.has(email)) || (phone && known.has(phone))) return;
    known.add(email); known.add(phone);
    const d = new Date(g('createdAt'));
    out.push({
      name: g('name'), email, phone, company: g('company'), source: g('source') || 'Google Sheet',
      status: ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'].includes(g('status')) ? g('status') : 'New',
      value: Number(String(g('value')).replace(/[^\d.]/g, '')) || 0, ...(isNaN(d.getTime()) ? {} : { createdAt: d.toISOString() }),
    });
  });
  return out;
};

export const sheetService = {
  async connect(url) {
    await wait();
    const id = extractSheetId(url);
    if (!id) throw new Error('That does not look like a Google Sheet link. Paste the full URL from your browser.');
    return { id, title: 'Leads Master Sheet' };
  },
  async history() { await wait(200); return SYNC_HISTORY; },
};

// Mock-backed service. When the backend is ready, swap each body for an `api` call
// (e.g. `return (await api.get('/leads')).data`). Components stay unchanged.
import { buildLeads } from '../data/mockLeads';
import { scoreLead } from '../utils/helpers';

const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
let db = buildLeads();

export const leadService = {
  async list() { await wait(); return [...db]; },
  async create(data) {
    await wait(150);
    const lead = { id: `L-${Date.now().toString().slice(-6)}`, createdAt: new Date().toISOString(), notes: [], followUpDone: false, utm: {}, ...data };
    lead.score = scoreLead(lead);
    db = [...db, lead];
    return lead;
  },
  async createMany(items) {
    await wait(300);
    const made = items.map((d, i) => { const l = { id: `L-${Date.now().toString().slice(-6)}${i}`, createdAt: new Date().toISOString(), notes: [], followUpDone: false, utm: {}, owner: 'Rajesh D', ...d }; l.score = scoreLead(l); return l; });
    db = [...made, ...db];
    return made;
  },
  async update(id, patch) {
    await wait(100);
    db = db.map((l) => (l.id === id ? { ...l, ...patch, score: scoreLead({ ...l, ...patch }) } : l));
    return db.find((l) => l.id === id);
  },
  async remove(ids) { await wait(150); db = db.filter((l) => !ids.includes(l.id)); return ids; },
};

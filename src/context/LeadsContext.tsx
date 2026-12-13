import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { leadService } from '../services/leadService';

export const LeadsContext = createContext(null);

export function LeadsProvider({ children }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setLeads(await leadService.list()); }
    catch { setError('Could not load leads. Check your connection and try again.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const addLead = useCallback(async (data) => { const l = await leadService.create(data); setLeads((p) => [...p, l]); toast.success('Lead added'); return l; }, []);
  const addMany = useCallback(async (items) => { const m = await leadService.createMany(items); setLeads((p) => [...m, ...p]); return m; }, []);
  const updateLead = useCallback(async (id, patch) => { const u = await leadService.update(id, patch); setLeads((p) => p.map((l) => (l.id === id ? u : l))); return u; }, []);
  const removeLeads = useCallback(async (ids) => { await leadService.remove(ids); setLeads((p) => p.filter((l) => !ids.includes(l.id))); toast.success(`${ids.length} lead${ids.length > 1 ? 's' : ''} deleted`); }, []);

  const value = useMemo(() => ({ leads, loading, error, reload: load, addLead, addMany, updateLead, removeLeads }), [leads, loading, error, load, addLead, addMany, updateLead, removeLeads]);
  return <LeadsContext.Provider value={value}>{children}</LeadsContext.Provider>;
}

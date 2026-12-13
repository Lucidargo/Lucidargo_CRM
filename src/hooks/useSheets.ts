import { useCallback, useState } from 'react';
import { sheetService, autoMap, analyzeRows } from '../services/sheetService';
import { parseCSV } from '../utils/helpers';

/** Holds the connected sheet, parsed rows, column mapping and analysis */
export default function useSheets() {
  const [sheet, setSheet] = useState(null);       // { id, title, source }
  const [data, setData] = useState({ headers: [], rows: [] });
  const [mapping, setMapping] = useState({});
  const [busy, setBusy] = useState(false);

  const connect = useCallback(async (url) => {
    setBusy(true);
    try { const s = await sheetService.connect(url); setSheet({ ...s, source: 'link' }); return s; }
    finally { setBusy(false); }
  }, []);

  const loadCSV = useCallback(async (file) => {
    const parsed = parseCSV(await file.text());
    setData(parsed); setMapping(autoMap(parsed.headers));
    setSheet((s) => s || { id: 'csv', title: file.name, source: 'csv' });
    return parsed;
  }, []);

  const analysis = data.rows.length ? analyzeRows(data.rows, mapping) : null;
  return { sheet, data, mapping, setMapping, analysis, busy, connect, loadCSV, disconnect: () => { setSheet(null); setData({ headers: [], rows: [] }); setMapping({}); } };
}

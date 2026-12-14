import { useState } from 'react';
import LeadCard from './LeadCard';
import { STATUS_COLORS } from '../../utils/constants';
import { formatCompactINR } from '../../utils/helpers';

export default function KanbanColumn({ status, leads, onDropLead, onOpen }) {
  const [over, setOver] = useState(false);
  const total = leads.reduce((a, l) => a + l.value, 0);
  return (
    <section
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onDropLead(e.dataTransfer.getData('text/plain'), status); }}
      className={`kanban-col w-72 shrink-0 rounded-[5px] bg-slate-50 border transition ${over ? 'kanban-col--over border-brand bg-brand-50/50' : 'border-line'}`}
      aria-label={`${status} column`}
    >
      <header className="px-3 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLORS[status] }} />
          <h3 className="text-sm font-semibold text-navy">{status}</h3>
          <span className="ml-auto text-xs text-slate-500">{leads.length}</span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">{formatCompactINR(total)}</p>
      </header>
      <div className="px-2 pb-2 space-y-2 max-h-[calc(100vh-290px)] overflow-y-auto min-h-[80px]">
        {leads.map((l) => <LeadCard key={l.id} lead={l} onOpen={onOpen} />)}
        {!leads.length && <p className="text-xs text-slate-400 text-center py-6">Drop a lead here</p>}
      </div>
    </section>
  );
}

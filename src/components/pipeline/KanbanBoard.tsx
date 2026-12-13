import KanbanColumn from './KanbanColumn';
import { STATUSES } from '../../utils/constants';

export default function KanbanBoard({ leads, onMove, onOpen }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
      {STATUSES.map((s) => (
        <KanbanColumn key={s} status={s} leads={leads.filter((l) => l.status === s)} onDropLead={onMove} onOpen={onOpen} />
      ))}
    </div>
  );
}

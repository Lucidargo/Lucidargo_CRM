import { useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import KanbanBoard from '../../components/pipeline/KanbanBoard';
import LeadDrawer from '../../components/leads/LeadDrawer';
import Loader from '../../components/common/Loader';
import ErrorState from '../../components/common/ErrorState';
import useLeads from '../../hooks/useLeads';
import { formatCompactINR } from '../../utils/helpers';

export default function Pipeline() {
  const { leads, loading, error, reload, updateLead, removeLeads } = useLeads();
  const [openId, setOpenId] = useState(null);
  const open = leads.find((l) => l.id === openId);
  const active = leads.filter((l) => !['Won', 'Lost'].includes(l.status));

  const move = async (id, status) => {
    const lead = leads.find((l) => l.id === id);
    if (!lead || lead.status === status) return;
    await updateLead(id, { status });
    toast.success(`${lead.name} moved to ${status}`);
  };

  return (
    <>
      <PageHeader title="Pipeline" subtitle={`${active.length} open deals worth ${formatCompactINR(active.reduce((a, l) => a + l.value, 0))}. Drag a card to change its stage.`} />
      {loading ? <Loader rows={5} /> : error ? <ErrorState message={error} onRetry={reload} /> : <KanbanBoard leads={leads} onMove={move} onOpen={(l) => setOpenId(l.id)} />}
      <LeadDrawer lead={open} onClose={() => setOpenId(null)} onUpdate={updateLead} onDelete={async (l) => { await removeLeads([l.id]); setOpenId(null); }} />
    </>
  );
}

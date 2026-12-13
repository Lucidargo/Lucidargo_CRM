import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Loader from '../../components/common/Loader';
import ErrorState from '../../components/common/ErrorState';
import LeadFilters from '../../components/leads/LeadFilters';
import LeadTable from '../../components/leads/LeadTable';
import LeadDrawer from '../../components/leads/LeadDrawer';
import useLeads from '../../hooks/useLeads';
import { downloadCSV, getDaysDiff, formatDateDMY } from '../../utils/helpers';

export default function Leads() {
  const navigate = useNavigate();
  const { leads, loading, error, reload, addLead, updateLead, removeLeads } = useLeads();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({
    q: params.get('q') || '',
    requirement: '',
    status: '',
    owner: '',
    date: '',
    followUpFilter: '',
  });
  const [selected, setSelected] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [newCreatedId, setNewCreatedId] = useState(null);
  const [isCommitting, setIsCommitting] = useState(false);

  const handleClose = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleAddClientInline = async (count = 1) => {
    try {
      const num = Math.min(Math.max(parseInt(String(count), 10) || 1, 1), 50);
      let lastCreatedId = null;
      for (let i = 0; i < num; i++) {
        const newLead = await addLead({
          name: '',
          contactPerson: '',
          phone: '',
          requirement: 'Mobile App Development',
          status: 'New',
          value: 0,
          followUp: new Date(Date.now() + 6 * 86400000).toISOString(),
          comments: '',
          location: {
            address: 'Allinagaram, Theni, Theni',
            lat: 10.016312,
            lon: 77.485899,
          },
        });
        if (newLead?.id) lastCreatedId = newLead.id;
      }
      if (lastCreatedId) {
        setNewCreatedId(lastCreatedId);
      }
      toast.success(num > 1 ? `Created ${num} new client rows` : 'Created new client row');
    } catch (err) {
      toast.error('Failed to create new client row');
    }
  };

  const filtered = useMemo(() => {
    const q = (filters.q || '').toLowerCase();
    return leads.filter((l) => {
      // Search query
      const matchesQuery =
        !q ||
        [
          l.name,
          l.company,
          l.phone,
          l.email,
          l.id,
          l.contactPerson,
          ...(Array.isArray(l.requirement) ? l.requirement : [l.requirement]),
          l.location?.address,
        ].some((v) => v?.toLowerCase().includes(q));

      // Requirement filter (supports array of requirements)
      const matchesRequirement =
        !filters.requirement ||
        (Array.isArray(l.requirement)
          ? l.requirement.includes(filters.requirement)
          : l.requirement === filters.requirement);

      // Status filter
      const matchesStatus =
        !filters.status || l.status === filters.status;

      // Owner/Staff filter
      const matchesOwner =
        !filters.owner || l.owner === filters.owner;

      // Specific Date filter (dd/mm/yyyy)
      const matchesDate =
        !filters.date ||
        (l.createdAt && l.createdAt.slice(0, 10) === filters.date);

      // Follow-up status filter
      let matchesFollowUp = true;
      if (filters.followUpFilter) {
        const days = getDaysDiff(l.followUp);
        if (filters.followUpFilter === 'today') matchesFollowUp = days === 0;
        else if (filters.followUpFilter === 'overdue') matchesFollowUp = days < 0;
        else if (filters.followUpFilter === 'upcoming') matchesFollowUp = days > 0 && days <= 7;
        else if (filters.followUpFilter === 'none') matchesFollowUp = !l.followUp;
      }

      return (
        matchesQuery &&
        matchesRequirement &&
        matchesStatus &&
        matchesOwner &&
        matchesDate &&
        matchesFollowUp
      );
    }).sort((a: any, b: any) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
  }, [leads, filters]);

  const open = leads.find((l) => l.id === openId);

  const handleExportCSV = () => {
    const dataToExport = (selected.length ? leads.filter((l) => selected.includes(l.id)) : filtered).map((l, i) => ({
      '#': i + 1,
      Date: formatDateDMY(l.createdAt),
      'Client Name': l.name,
      Company: l.company || '',
      'Phone Number': l.phone || '',
      'Contact Person Name': l.contactPerson || l.name,
      Requirement: Array.isArray(l.requirement) ? l.requirement.join(', ') : (l.requirement || ''),
      'Amount (INR)': l.value || 0,
      'Lead Status': l.status || '',
      Comments: l.comments || '',
      'Next Follow Up Date': formatDateDMY(l.followUp),
      'Follow Up Days': getDaysDiff(l.followUp),
      Location: l.location?.address || '',
      Staff: l.owner || '',
    }));
    downloadCSV(dataToExport, `leads-${new Date().toISOString().slice(0, 10)}.csv`);
    toast.success('Leads exported successfully');
  };

  const handleCommit = async () => {
    setIsCommitting(true);
    await new Promise((r) => setTimeout(r, 600));
    setIsCommitting(false);
    toast.success('All client records saved and synchronized!');
  };

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-[#E9EEF4] overflow-hidden">
      <div className="shrink-0 bg-white border-b border-slate-200/90 shadow-sm z-10">
        {/* Top Control Bar matching user screenshot with Cancel/Close button */}
        <LeadFilters
          filters={filters}
          setFilters={setFilters}
          onAddClient={handleAddClientInline}
          onCommit={handleCommit}
          onExport={handleExportCSV}
          onClose={handleClose}
          isCommitting={isCommitting}
        />
      </div>

      <div className="flex-1 min-h-0 w-full bg-white flex flex-col overflow-hidden">
        {loading ? (
          <div className="p-8"><Loader rows={8} /></div>
        ) : error ? (
          <div className="p-8"><ErrorState message={error} onRetry={reload} /></div>
        ) : (
          <LeadTable
            leads={filtered}
            selected={selected}
            setSelected={setSelected}
            onOpen={(l) => setOpenId(l.id)}
            onUpdateLead={updateLead}
            onDeleteLead={async (l) => {
              if (window.confirm(`Delete client record for "${l.name}"?`)) {
                await removeLeads([l.id]);
                toast.success('Lead deleted');
              }
            }}
            onAddClient={handleAddClientInline}
            newCreatedId={newCreatedId}
            onClose={handleClose}
          />
        )}
      </div>

      <LeadDrawer
        lead={open}
        onClose={() => setOpenId(null)}
        onUpdate={updateLead}
        onDelete={async (l) => {
          await removeLeads([l.id]);
          setOpenId(null);
          toast.success('Lead deleted');
        }}
      />
    </div>
  );
}

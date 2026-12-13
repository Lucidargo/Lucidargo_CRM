import { useState } from 'react';
import { Building2, CalendarClock, Mail, MessageCircle, Pencil, Phone, Trash2, User } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Avatar from '../common/Avatar';
import { StatusBadge, ScoreBadge } from '../common/StatusBadge';
import LeadForm from './LeadForm';
import { STATUSES } from '../../utils/constants';
import { formatDate, formatINR, sanitize, timeAgo } from '../../utils/helpers';

export default function LeadDrawer({ lead, onClose, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState('');
  if (!lead) return null;

  const addNote = async () => {
    const text = sanitize(note); if (!text) return;
    await onUpdate(lead.id, { notes: [{ id: Date.now(), text, at: new Date().toISOString(), by: 'You' }, ...lead.notes] });
    setNote('');
  };

  return (
    <Modal open side onClose={() => { setEditing(false); onClose(); }} title={editing ? 'Edit lead' : 'Lead details'}>
      {editing ? (
        <LeadForm initial={lead} onCancel={() => setEditing(false)} onSubmit={async (d) => { await onUpdate(lead.id, d); setEditing(false); }} />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar name={lead.name} size="lg" />
            <div className="min-w-0">
              <h3 className="font-semibold text-navy truncate">{lead.name}</h3>
              <p className="text-sm text-slate-500 truncate">{lead.company}</p>
              <div className="mt-2 flex gap-2"><StatusBadge status={lead.status} /><ScoreBadge score={lead.score} /></div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <a href={`tel:${lead.phone}`} className="btn-q"><Phone className="h-4 w-4" />Call</a>
            <a href={`https://wa.me/91${lead.phone}`} target="_blank" rel="noreferrer" className="btn-q"><MessageCircle className="h-4 w-4" />WhatsApp</a>
            <a href={`mailto:${lead.email}`} className="btn-q"><Mail className="h-4 w-4" />Email</a>
          </div>
          <style>{`.btn-q{display:flex;align-items:center;justify-content:center;gap:6px;height:36px;border:1px solid #E5E7EB;border-radius:8px;font-size:12px;font-weight:500;color:#334155}.btn-q:hover{background:#F8FAFC}`}</style>

          <dl className="grid grid-cols-2 gap-4 text-sm">
            {[
              ['Phone', lead.phone, Phone],
              ['Contact Person', lead.contactPerson || lead.name, User],
              ['Requirement', Array.isArray(lead.requirement) ? lead.requirement.join(', ') : (lead.requirement || 'Website Development'), Building2],
              ['Email', lead.email || '—', Mail],
              ['Staff Assigned', lead.owner, Building2],
              ['Deal value', formatINR(lead.value), Building2],
              ['Next follow-up', formatDate(lead.followUp), CalendarClock],
              ['Location', lead.location?.address || 'Allinagaram, Theni, Theni', Building2],
            ].map(([k, v]) => (
              <div key={k} className="min-w-0"><dt className="text-xs text-slate-500">{k}</dt><dd className="font-medium text-navy truncate">{v}</dd></div>
            ))}
          </dl>

          {lead.utm?.source && (
            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              UTM · source <b>{lead.utm.source}</b> · medium <b>{lead.utm.medium}</b> · campaign <b>{lead.utm.campaign}</b>
            </div>
          )}

          <div>
            <label className="label" htmlFor="st">Move to stage</label>
            <select id="st" className="input" value={lead.status} onChange={(e) => onUpdate(lead.id, { status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </div>

          <div>
            <p className="label">Notes and timeline</p>
            <div className="flex gap-2">
              <input value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addNote()} className="input" placeholder="Add a note…" />
              <Button onClick={addNote} variant="secondary">Add</Button>
            </div>
            <ul className="mt-4 space-y-3 border-l-2 border-brand-100 pl-4">
              {lead.notes.map((n) => (
                <li key={n.id}><p className="text-sm text-navy">{n.text}</p><p className="text-xs text-slate-500">{n.by} · {timeAgo(n.at)}</p></li>
              ))}
            </ul>
          </div>

          <div className="flex gap-2 pt-2 border-t border-line">
            <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)} className="flex-1">Edit</Button>
            <Button variant="danger" icon={Trash2} onClick={() => onDelete(lead)}>Delete</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

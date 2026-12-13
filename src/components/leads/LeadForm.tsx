import { useState } from 'react';
import Button from '../common/Button';
import { OWNERS, SOURCES, STATUSES, REQUIREMENTS } from '../../utils/constants';
import { isEmail, normalizePhone, sanitize } from '../../utils/helpers';

const blank = {
  name: '',
  contactPerson: '',
  email: '',
  phone: '',
  company: '',
  requirement: 'Website Development',
  source: 'Manual Entry',
  status: 'Follow Up',
  owner: OWNERS[0],
  value: '',
  followUp: '',
  comments: '',
  locationAddress: 'Allinagaram, Theni, Theni',
  lat: '10.016312',
  lon: '77.485899',
};

export default function LeadForm({ initial, onSubmit, onCancel }) {
  const [f, setF] = useState(
    initial
      ? {
          ...blank,
          ...initial,
          contactPerson: initial.contactPerson || initial.name || '',
          requirement: initial.requirement || 'Website Development',
          comments: initial.comments || '',
          locationAddress: initial.location?.address || 'Allinagaram, Theni, Theni',
          lat: initial.location?.lat || '10.016312',
          lon: initial.location?.lon || '77.485899',
          followUp: initial.followUp?.slice(0, 10) || '',
        }
      : blank
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const set = (k: string) => (e: any) => setF((p: any) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (sanitize(f.name).length < 2) err.name = 'Enter the client name.';
    if (f.email && !isEmail(f.email)) err.email = 'Enter a valid email address.';
    if (f.phone && normalizePhone(f.phone).length < 10) err.phone = 'Enter a 10-digit phone number.';
    setErrors(err);
    if (Object.keys(err).length) return;
    setSaving(true);
    await onSubmit({
      ...f,
      name: sanitize(f.name),
      contactPerson: sanitize(f.contactPerson || f.name),
      company: sanitize(f.company),
      requirement: f.requirement,
      comments: sanitize(f.comments),
      email: f.email.trim().toLowerCase(),
      phone: normalizePhone(f.phone),
      value: Number(f.value) || 0,
      location: {
        address: sanitize(f.locationAddress || 'Allinagaram, Theni, Theni'),
        lat: Number(f.lat) || 10.016312,
        lon: Number(f.lon) || 77.485899,
      },
      followUp: f.followUp ? new Date(f.followUp).toISOString() : new Date(Date.now() + 6 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setSaving(false);
  };

  const Field = ({ k, label, type = 'text', ...p }) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} type={type} value={f[k]} onChange={set(k)} className="input" aria-invalid={!!errors[k]} {...p} />
      {errors[k] && <p className="text-xs text-rose-600 mt-1">{errors[k]}</p>}
    </div>
  );
  const Sel = ({ k, label, options }) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <select id={k} value={f[k]} onChange={set(k)} className="input">
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4" noValidate>
      <div className="sm:col-span-2">
        {Field({ k: 'name', label: 'Client Name / Label', placeholder: 'e.g. Rajesh Kumar / Tech Voice' })}
      </div>
      {Field({ k: 'contactPerson', label: 'Contact Person Name', placeholder: 'e.g. Rajesh (Director)' })}
      {Field({ k: 'phone', label: 'Phone Number', placeholder: '10-digit mobile number' })}
      {Field({ k: 'email', label: 'Email', type: 'email', placeholder: 'name@company.com' })}
      {Field({ k: 'company', label: 'Company Name', placeholder: 'Business name' })}
      
      {Sel({ k: 'requirement', label: 'Requirement', options: REQUIREMENTS })}
      {Sel({ k: 'status', label: 'Lead Status', options: STATUSES })}
      {Sel({ k: 'owner', label: 'Staff Assigned', options: OWNERS })}
      {Field({ k: 'value', label: 'Amount (₹)', type: 'number', min: 0, placeholder: '0' })}
      
      <div className="sm:col-span-2">
        {Field({ k: 'followUp', label: 'Next Follow-up Date', type: 'date' })}
      </div>
      
      <div className="sm:col-span-2">
        <label className="label" htmlFor="comments">Comments / Internal Remarks</label>
        <textarea
          id="comments"
          rows={2}
          value={f.comments}
          onChange={set('comments')}
          className="input !h-auto py-2"
          placeholder="Internal remarks, follow-up notes, discussion summary..."
        />
      </div>

      <div className="sm:col-span-2">
        {Field({ k: 'locationAddress', label: 'Location (Captured Live)', placeholder: 'e.g. Allinagaram, Theni, Theni' })}
      </div>

      <div className="sm:col-span-2 flex justify-end gap-2 pt-2 border-t border-slate-100">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving} className="!bg-[#007A3D] hover:!bg-[#006633] text-white">
          {initial ? 'Save changes' : 'Add Client'}
        </Button>
      </div>
    </form>
  );
}

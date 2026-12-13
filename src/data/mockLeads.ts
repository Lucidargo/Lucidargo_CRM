import { OWNERS, SOURCES, STATUSES } from '../utils/constants';
import { scoreLead } from '../utils/helpers';

let seed = 42;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = (a) => a[Math.floor(rnd() * a.length)];

const first = ['Arun', 'Divya', 'Suresh', 'Meena', 'Vignesh', 'Lakshmi', 'Harish', 'Nithya', 'Gokul', 'Revathi', 'Prakash', 'Sangeetha', 'Manoj', 'Deepa', 'Bala', 'Kavya'];
const last = ['Kumar', 'Raj', 'Murugan', 'Selvam', 'Pandian', 'Iyer', 'Natarajan', 'Devi', 'Krishnan', 'Babu'];
const biz = ['Sri Murugan Jewellers', 'Annai Hospitals', 'Velan Motors', 'Green Leaf Resorts', 'Kovai Textiles', 'Madurai Spices', 'Bright Dental Care', 'Royal Cottages', 'Sakthi Auto Care', 'Pearl Fashions', 'Nila Foods', 'Techno Mart'];

const reqs = [
  'Website Development', 'E-Commerce Store', 'CRM / ERP Software',
  'Mobile App Development', 'Digital Marketing / SEO', 'Graphic Design & Branding',
];
const locations = [
  { address: 'Allinagaram, Theni, Theni', lat: 10.016312, lon: 77.485899 },
  { address: 'Gandhipuram, Coimbatore', lat: 11.016844, lon: 76.955833 },
  { address: 'Anna Nagar, Madurai', lat: 9.925201, lon: 78.119774 },
  { address: 'T. Nagar, Chennai', lat: 13.041842, lon: 80.234125 },
  { address: 'Thillai Nagar, Trichy', lat: 10.826998, lon: 78.685585 },
];

const DAY = 86400000;
export const buildLeads = (n = 64) => {
  seed = 42;
  return Array.from({ length: n }, (_, i) => {
    const name = `${pick(first)} ${pick(last)}`;
    const contactPerson = i % 3 === 0 ? `${pick(first)} (${pick(['Manager', 'Proprietor', 'Director', 'Partner'])})` : name;
    const createdAt = new Date(Date.now() - Math.floor(rnd() * 45) * DAY - Math.floor(rnd() * 20) * 3600000).toISOString();
    const followUpDate = new Date(Date.now() + (Math.floor(rnd() * 12) - 3) * DAY);
    const loc = pick(locations);
    const lead: any = {
      id: `L-${1001 + i}`,
      name,
      contactPerson,
      requirement: pick(reqs),
      email: `${name.toLowerCase().replace(/\s/g, '.')}${i}@example.com`,
      phone: `9${Math.floor(100000000 + rnd() * 899999999)}`,
      company: pick(biz),
      source: pick(SOURCES.slice(0, 7)),
      status: i === 0 ? 'Follow Up' : pick(STATUSES),
      owner: pick(OWNERS),
      value: Math.round((10 + rnd() * 190) / 5) * 5000,
      createdAt,
      updatedAt: createdAt,
      followUp: followUpDate.toISOString(),
      followUpDone: false,
      comments: i % 2 === 0 ? 'Internal Remarks: Follow up for proposal discussion.' : 'Client requested budget quotation over WhatsApp.',
      location: loc,
      utm: { source: pick(['google', 'instagram', 'facebook', 'direct']), medium: pick(['cpc', 'social', 'organic']), campaign: pick(['launch', 'diwali', 'brand']) },
      notes: [{ id: 1, text: 'Enquired about a website and asked for a quotation.', at: createdAt, by: 'System' }],
    };
    lead.score = scoreLead(lead);
    return lead;
  }).sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
};

export const TEAM = OWNERS.map((name, i) => ({
  id: i + 1, name, role: ['Admin', 'Manager', 'Sales', 'Sales'][i], email: `${name.split(' ')[0].toLowerCase()}@ravnex.in`,
}));

export const SYNC_HISTORY = [
  { id: 1, at: new Date(Date.now() - 3600000).toISOString(), rows: 24, added: 6, status: 'Success', note: 'Auto-sync' },
  { id: 2, at: new Date(Date.now() - 86400000).toISOString(), rows: 18, added: 4, status: 'Success', note: 'Auto-sync' },
  { id: 3, at: new Date(Date.now() - 2 * 86400000).toISOString(), rows: 0, added: 0, status: 'Error', note: 'Sheet access denied. Share the sheet with the service account email.' },
  { id: 4, at: new Date(Date.now() - 3 * 86400000).toISOString(), rows: 31, added: 31, status: 'Success', note: 'Manual import' },
];

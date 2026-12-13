import {
  LayoutDashboard, Users, Kanban, BarChart3,
  CalendarClock, UsersRound, TrendingUp, LineChart,
  Receipt, FilePlus2, FileText, AppWindow, BellRing,
} from 'lucide-react';

export const STATUSES = ['New', 'Follow Up', 'Contacted', 'Qualified', 'Proposal', 'Proposal Shared', 'Got Mail Approval', 'Won', 'Lost'];
export const REQUIREMENTS = [
  'Website Development',
  'E-Commerce Store',
  'CRM / ERP Software',
  'Mobile App Development',
  'Digital Marketing / SEO',
  'Graphic Design & Branding',
  'Cloud & Hosting Solutions',
];
export const SOURCES = ['Website Form', 'Landing Page', 'Social Media', 'WhatsApp', 'Email', 'Referral', 'Manual Entry', 'Google Sheet'];
export const OWNERS = ['Rajesh D', 'Priya S', 'Karthik M', 'Anitha R'];
export const SCORES = ['Hot', 'Warm', 'Cold'];

export const STATUS_STYLES = {
  New: 'bg-blue-50 text-blue-700 ring-blue-200/80',
  Contacted: 'bg-violet-50 text-violet-700 ring-violet-200/80',
  Qualified: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
  Proposal: 'bg-amber-50 text-amber-700 ring-amber-200/80',
  'Follow Up': 'bg-indigo-50 text-indigo-700 ring-indigo-200/80',
  'Proposal Shared': 'bg-purple-50 text-purple-700 ring-purple-200/80',
  'Got Mail Approval': 'bg-teal-50 text-teal-700 ring-teal-200/80',
  Won: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
  Lost: 'bg-slate-100 text-slate-600 ring-slate-200',
};
export const SCORE_STYLES = {
  Hot: 'bg-rose-50 text-rose-700 ring-rose-200/80',
  Warm: 'bg-orange-50 text-orange-700 ring-orange-200/80',
  Cold: 'bg-sky-50 text-sky-700 ring-sky-200/80',
};
export const STATUS_COLORS = {
  New: '#4F46E5',
  Contacted: '#8B5CF6',
  Qualified: '#10B981',
  Proposal: '#F59E0B',
  'Follow Up': '#3B82F6',
  'Proposal Shared': '#A855F7',
  'Got Mail Approval': '#14B8A6',
  Won: '#059669',
  Lost: '#94A3B8',
};
export const CHART_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#7C3AED', '#EC4899', '#06B6D4', '#64748B', '#1E1B4B'];

export const MODULE_NAV = {
  leads: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/leads', label: 'Leads', icon: Users, badge: 'newLeads' },
    { to: '/pipeline', label: 'Pipeline', icon: Kanban },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/follow-ups', label: 'Follow-ups', icon: CalendarClock, badge: 'followUps' },
    { to: '/team', label: 'Team', icon: UsersRound },
  ],
  billing: [
    { to: '/billing', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/billing/revenue-reports', label: 'Revenue Reports', icon: TrendingUp },
    { to: '/billing/projection-log', label: 'Projection Hub', icon: LineChart },
    { to: '/billing/bill-log', label: 'Bills Hub', icon: Receipt },
    { to: '/billing/build-invoice', label: 'Build Invoice', icon: FilePlus2 },
    { to: '/billing/view-invoice', label: 'View Invoice', icon: FileText },
  ],
  webapp: [
    { to: '/web-app', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/web-app/app-suite', label: 'FluidStack', icon: AppWindow },
    { to: '/web-app/renewals', label: 'Renewal System', icon: BellRing },
  ],
};

export const NAV_ITEMS = MODULE_NAV.leads;

export const CRM_FIELDS = [
  { key: 'name', label: 'Name', aliases: ['name', 'full name', 'customer', 'lead name', 'client'] },
  { key: 'email', label: 'Email', aliases: ['email', 'mail', 'e-mail', 'email id'] },
  { key: 'phone', label: 'Phone', aliases: ['phone', 'mobile', 'contact', 'whatsapp', 'number', 'phone number'] },
  { key: 'company', label: 'Company', aliases: ['company', 'organization', 'business', 'firm'] },
  { key: 'source', label: 'Source', aliases: ['source', 'channel', 'platform', 'lead source'] },
  { key: 'status', label: 'Status', aliases: ['status', 'stage', 'lead status'] },
  { key: 'value', label: 'Deal value', aliases: ['value', 'amount', 'budget', 'deal value', 'price'] },
  { key: 'createdAt', label: 'Date', aliases: ['date', 'created', 'created at', 'timestamp', 'enquiry date'] },
];

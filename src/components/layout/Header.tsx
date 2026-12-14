import { useContext, useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, Menu, Search, Users, Receipt, AppWindow, ChevronDown, Check
} from 'lucide-react';
import { SidebarContext } from '../../context/SidebarContext';
import { useModule } from '../../context/ModuleContext';
import useAuth from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import ThemeToggle from '../common/ThemeToggle';
import { cx } from '../../utils/helpers';

const MODULE_CONFIG = [
  { id: 'leads', label: 'Lead Flow', desc: 'CRM & Pipeline Hub', defaultPath: '/', icon: <Users className="h-4 w-4" /> },
  { id: 'billing', label: 'Billing Log', desc: 'Invoices, GST & Revenue', defaultPath: '/billing', icon: <Receipt className="h-4 w-4" /> },
  { id: 'webapp', label: 'Fluid Stack', desc: 'App Suite & Deployments', defaultPath: '/web-app', icon: <AppWindow className="h-4 w-4" /> },
];

export default function Header() {
  const { setMobileOpen } = useContext(SidebarContext);
  const { currentModule, setCurrentModule } = useModule();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [moduleMenuOpen, setModuleMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Wire Ctrl+K / Cmd+K shortcut to focus global search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Urgent Renewals count for animated badge
  const urgentRenewalsCount = useMemo(() => {
    try {
      const saved = localStorage.getItem('leadflow_renewal_records_v1');
      if (saved) {
        const list = JSON.parse(saved);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const count = list.filter((r: any) => {
          if (!r.renewalDate) return false;
          const target = new Date(r.renewalDate);
          target.setHours(0, 0, 0, 0);
          const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          return diff <= 10;
        }).length;
        if (count > 0) return count;
      }
    } catch {}
    return 4;
  }, []);

  const activeModule = MODULE_CONFIG.find((m) => m.id === currentModule) || MODULE_CONFIG[0];

  const handleSelectModule = (mod: typeof MODULE_CONFIG[number]) => {
    setCurrentModule(mod.id);
    setModuleMenuOpen(false);
    navigate(mod.defaultPath);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentModule === 'billing') {
      navigate(`/billing/bill-log`);
    } else if (currentModule === 'webapp') {
      navigate(`/web-app/app-suite`);
    } else {
      navigate(`/leads?q=${encodeURIComponent(q)}`);
    }
  };

  return (
    <header className="sticky top-0 z-20 h-[72px] bg-white/85 backdrop-blur-md border-b border-[#EAEEF6] flex items-center gap-3 px-4 sm:px-6 lg:px-8">
      <button
        className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:bg-[#F5F3FF] hover:text-[#6D28D9]"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Search bar matching Screenshot 1 & 2 */}
      <form onSubmit={submit} className="relative flex-1 max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          ref={searchInputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search leads, companies, phone..."
          aria-label="Search leads"
          className="w-full h-10 pl-10 pr-16 text-xs sm:text-[13px] bg-[#F6F8FC] hover:bg-[#F1F4FA] focus:bg-white border border-[#E6EAF4] rounded-[5px] placeholder:text-slate-400 text-slate-700 font-medium focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/15 focus:outline-none transition"
        />
        <span className="hidden sm:inline-flex items-center gap-0.5 absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-[5px] bg-white border border-slate-200/80 text-[10px] font-bold text-slate-400 shadow-2xs pointer-events-none">
          Ctrl + K
        </span>
      </form>

      <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
        {/* Dark / Light Mode Toggle (Left near Module Switcher) */}
        <ThemeToggle />

        {/* Module Switcher Pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setModuleMenuOpen(!moduleMenuOpen)}
            className="flex items-center gap-2 h-10 px-3.5 rounded-[5px] border border-[#E6EAF4] bg-[#F8FAFC] hover:bg-[#F5F3FF] hover:border-violet-200 text-xs font-bold text-[#1E1B4B] transition shadow-2xs cursor-pointer"
            aria-label="Switch Module"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 shrink-0" />
            <span className="flex items-center gap-1.5 text-[#6D28D9]">
              {activeModule.icon}
              <span className="font-extrabold text-[#1E1B4B]">{activeModule.label}</span>
            </span>
            <ChevronDown className={cx('h-3.5 w-3.5 text-slate-400 transition-transform duration-200', moduleMenuOpen && 'rotate-180')} />
          </button>

          {moduleMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setModuleMenuOpen(false)} />
              <div className="absolute right-0 mt-2 w-68 bg-white rounded-[5px] p-2 z-50 shadow-2xl border border-[#EAEEF6] animate-dropdown font-sans">
                <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Switch Workspace Module
                </div>
                <div className="space-y-1">
                  {MODULE_CONFIG.map((m) => {
                    const isSelected = currentModule === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleSelectModule(m)}
                        className={cx(
                          'w-full flex items-center gap-3 px-3 py-2.5 rounded-[5px] text-left transition cursor-pointer',
                          isSelected
                            ? 'bg-[#F5F3FF] text-[#6D28D9] font-bold'
                            : 'hover:bg-slate-50 text-slate-700 font-medium'
                        )}
                      >
                        <div
                          className={cx(
                            'w-9 h-9 rounded-[5px] flex items-center justify-center shrink-0 transition',
                            isSelected
                              ? 'bg-gradient-to-br from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white shadow-sm'
                              : 'bg-slate-100 text-slate-500'
                          )}
                        >
                          {m.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs flex items-center justify-between">
                            <span className={cx(isSelected ? 'font-extrabold text-[#1E1B4B]' : 'font-semibold text-slate-800')}>
                              {m.label}
                            </span>
                            {isSelected && <Check className="h-3.5 w-3.5 text-[#6D28D9] shrink-0" />}
                          </div>
                          <p className="text-[10.5px] text-slate-400 truncate mt-0.5">{m.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Notification Bell -> Opens Website Renewal System Full View */}
        <button
          type="button"
          onClick={() => navigate('/web-app/renewals')}
          className="relative w-10 h-10 rounded-[5px] border border-[#E6EAF4] bg-white hover:bg-[#F5F3FF] hover:border-violet-200 text-slate-600 hover:text-[#6D28D9] flex items-center justify-center transition active:scale-95 cursor-pointer group"
          aria-label="Website Renewal System"
          title="Open Website Renewal System"
        >
          <Bell className="h-[18px] w-[18px] group-hover:rotate-12 transition-transform duration-200" />
          {urgentRenewalsCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 px-1 rounded-full bg-rose-500 text-[10px] font-black text-white items-center justify-center ring-2 ring-white shadow-xs">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative">{urgentRenewalsCount}</span>
            </span>
          )}
        </button>

        {/* User Profile Pill matching Screenshot 1 & 2 */}
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="hidden sm:flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-[5px] border border-[#E6EAF4] bg-white hover:bg-[#F5F3FF] hover:border-violet-200 transition cursor-pointer"
          title="Workspace Settings"
        >
          <Avatar name={user?.name || 'Rajesh D'} size="sm" />
          <div className="text-left leading-tight">
            <div className="text-xs font-bold text-[#1E1B4B]">{user?.name || 'Rajesh D'}</div>
            <div className="text-[10px] font-semibold text-slate-400">{user?.role || 'Super Admin'}</div>
          </div>
        </button>
      </div>
    </header>
  );
}

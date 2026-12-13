import { useContext, useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronsLeft, ChevronsRight, LogOut, X, Settings, UserCheck, Crown, ArrowRight, Headphones
} from 'lucide-react';
import toast from 'react-hot-toast';
import { SidebarContext } from '../../context/SidebarContext';
import { useModule } from '../../context/ModuleContext';
import useAuth from '../../hooks/useAuth';
import useLeads from '../../hooks/useLeads';
import { MODULE_NAV } from '../../utils/constants';
import { cx } from '../../utils/helpers';
import Avatar from '../common/Avatar';

export default function Sidebar({ isHidden = false }: { isHidden?: boolean }) {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useContext<any>(SidebarContext);
  const { currentModule } = useModule();
  const { user, logout } = useAuth();
  const { leads } = useLeads();
  const navigate = useNavigate();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems = MODULE_NAV[currentModule] || MODULE_NAV.leads;

  const badges = useMemo(() => ({
    newLeads: leads.filter((l: any) => l.status === 'New').length,
    followUps: leads.filter((l: any) => !l.followUpDone && new Date(l.followUp).getTime() <= new Date(new Date().setHours(23, 59, 59, 999)).getTime()).length,
  }), [leads]);

  const narrow = collapsed && !mobileOpen;

  const moduleSubtitle =
    currentModule === 'billing'
      ? 'Smart Billing · Finance'
      : currentModule === 'webapp'
      ? 'Fluid Stack · Cloud'
      : 'Build · Automate · Grow';

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    await new Promise((r) => setTimeout(r, 450));
    logout();
    setLoggingOut(false);
    setShowLogoutModal(false);
    toast.success('Successfully logged out');
    navigate('/login');
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#1E1B4B]/40 backdrop-blur-xs lg:hidden transition-opacity duration-300"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cx(
          'fixed z-40 inset-y-0 left-0 flex flex-col bg-white/95 backdrop-blur-md border-r border-[#EAEEF6] transition-all duration-300 ease-in-out select-none shadow-[4px_0_24px_-8px_rgba(79,70,229,0.06)]',
          narrow ? 'w-[76px]' : 'w-64',
          isHidden
            ? '-translate-x-full pointer-events-none'
            : (mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')
        )}
      >
        {/* Top Brand Header */}
        <div className="h-[72px] shrink-0 flex items-center justify-between px-4 border-b border-[#F1F4FA] overflow-hidden relative">
          <div
            onClick={narrow ? () => setCollapsed(false) : undefined}
            className={cx(
              'flex items-center gap-3 min-w-0 transition-all duration-300 ease-in-out',
              narrow ? 'cursor-pointer group' : 'flex-1'
            )}
            title={narrow ? 'Click to expand sidebar' : undefined}
          >
            <div className="relative w-10 h-10 shrink-0 flex items-center justify-center rounded-[5px] bg-gradient-to-br from-[#F5F3FF] via-[#EDE9FE] to-[#EEF2FF] border border-violet-200/70 p-1.5 shadow-xs">
              <img
                src="/Logo.png"
                alt="Lucidargo"
                className={cx(
                  'w-full h-full object-contain transition-all duration-300 ease-in-out',
                  narrow && 'group-hover:opacity-20 group-hover:scale-90'
                )}
              />
              {narrow && (
                <div className="absolute inset-0 flex items-center justify-center text-[#6D28D9] opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 ease-in-out">
                  <ChevronsRight className="h-5 w-5 stroke-[2.5]" />
                </div>
              )}
            </div>

            <div
              className={cx(
                'flex flex-col min-w-0 overflow-hidden transition-all duration-300 ease-in-out whitespace-nowrap',
                narrow ? 'max-w-0 opacity-0 -translate-x-4 pointer-events-none' : 'max-w-[160px] opacity-100 translate-x-0'
              )}
            >
              <div className="text-[18px] font-extrabold tracking-tight leading-none text-[#1E1B4B] select-none">
                Lucid<span className="bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent">argo</span>
              </div>
              <div className="text-[10px] font-semibold tracking-wide text-slate-400 mt-1 select-none">
                {moduleSubtitle}
              </div>
            </div>
          </div>

          <div
            className={cx(
              'flex items-center gap-1 transition-all duration-300 ease-in-out shrink-0',
              narrow ? 'max-w-0 opacity-0 overflow-hidden pointer-events-none' : 'max-w-[60px] opacity-100'
            )}
          >
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="hidden lg:flex p-1.5 rounded-[5px] text-slate-400 hover:text-[#6D28D9] hover:bg-[#F5F3FF] transition-colors items-center justify-center cursor-pointer active:scale-95"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <ChevronsLeft className="h-4 w-4 stroke-[2]" />
            </button>
            <button
              className="lg:hidden p-1.5 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon, badge }: any) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/' || to === '/billing' || to === '/web-app'}
              title={narrow ? label : undefined}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => cx(
                'group relative flex items-center h-10 rounded-[5px] px-3 text-[13px] font-semibold transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white shadow-md shadow-violet-500/20'
                  : 'text-slate-600 hover:bg-[#F5F3FF] hover:text-[#1E1B4B]'
              )}
            >
              {({ isActive }) => (
                <>
                  <div className="w-5 h-5 shrink-0 flex items-center justify-center mr-3">
                    <Icon className={cx('h-[18px] w-[18px] shrink-0 transition-transform duration-200', !isActive && 'text-slate-400 group-hover:text-[#6D28D9]')} />
                  </div>
                  <span
                    className={cx(
                      'truncate transition-all duration-300 ease-in-out whitespace-nowrap',
                      narrow ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[160px] opacity-100'
                    )}
                  >
                    {label}
                  </span>
                  {badge && badges[badge] > 0 && currentModule === 'leads' && (
                    narrow
                      ? <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#7C3AED]" />
                      : (
                        <span
                          className={cx(
                            'ml-auto text-[11px] font-bold rounded-full px-2 py-0.5',
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-violet-100 text-[#6D28D9]'
                          )}
                        >
                          {badges[badge]}
                        </span>
                      )
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Quick Expand Toggle for Collapsed Mode */}
        {narrow && (
          <div className="px-3 pb-2">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="w-full h-9 rounded-[5px] bg-[#F5F3FF] hover:bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center transition active:scale-95 cursor-pointer"
              title="Expand sidebar"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* User Portal & Settings Navigation Items */}
        <div className="px-3 pt-2 pb-2 border-t border-[#F1F4FA] space-y-1">
          <NavLink
            to="/user-portal"
            title={narrow ? 'User Portal' : undefined}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => cx(
              'group relative flex items-center h-10 rounded-[5px] px-3 text-[13px] font-semibold transition-all duration-200',
              isActive
                ? 'bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white shadow-md shadow-violet-500/20'
                : 'text-slate-600 hover:bg-[#F5F3FF] hover:text-[#1E1B4B]'
            )}
          >
            {({ isActive }) => (
              <>
                <div className="w-5 h-5 shrink-0 flex items-center justify-center mr-3">
                  <UserCheck className={cx('h-[18px] w-[18px] shrink-0 transition-transform duration-200', !isActive && 'text-[#6D28D9] group-hover:scale-110')} />
                </div>
                <span
                  className={cx(
                    'truncate transition-all duration-300 ease-in-out whitespace-nowrap',
                    narrow ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[160px] opacity-100'
                  )}
                >
                  User Portal
                </span>
              </>
            )}
          </NavLink>

          <NavLink
            to="/settings"
            title={narrow ? 'Settings' : undefined}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => cx(
              'group relative flex items-center h-10 rounded-[5px] px-3 text-[13px] font-semibold transition-all duration-200',
              isActive
                ? 'bg-gradient-to-r from-[#2563EB] via-[#4F46E5] to-[#7C3AED] text-white shadow-md shadow-violet-500/20'
                : 'text-slate-600 hover:bg-[#F5F3FF] hover:text-[#1E1B4B]'
            )}
          >
            {({ isActive }) => (
              <>
                <div className="w-5 h-5 shrink-0 flex items-center justify-center mr-3">
                  <Settings className={cx('h-[18px] w-[18px] shrink-0 transition-transform duration-300 group-hover:rotate-45', !isActive && 'text-slate-400 group-hover:text-[#6D28D9]')} />
                </div>
                <span
                  className={cx(
                    'truncate transition-all duration-300 ease-in-out whitespace-nowrap',
                    narrow ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[160px] opacity-100'
                  )}
                >
                  Settings
                </span>
              </>
            )}
          </NavLink>
        </div>

        {/* Lucidargo Cloud Promo Card (Screenshot 2 Gradient Style, 5px Radius) */}
        {!narrow && (
          <div className="px-3 pb-3 hidden xl:block">
            <div className="relative overflow-hidden rounded-[5px] bg-gradient-to-br from-[#3B82F6] via-[#6D28D9] to-[#A855F7] text-white p-4 shadow-md shadow-violet-500/20 group transition-all duration-300 hover:shadow-lg">
              <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/15 blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />
              <div className="relative z-10">
                <div className="w-8 h-8 rounded-[5px] bg-white/15 backdrop-blur-xs flex items-center justify-center mb-2.5 text-amber-300">
                  <Crown className="h-4 w-4 fill-amber-300/90" />
                </div>
                <div className="text-[13px] font-extrabold leading-snug">
                  Lucidargo Pro Suite
                </div>
                <p className="text-[11px] text-white/85 leading-relaxed mt-1 font-medium">
                  Get smart automation, GST billing &amp; advanced analytics.
                </p>
                <a
                  href="https://lucidargo.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 w-full h-8 rounded-[5px] bg-[#0F172A]/85 hover:bg-[#0F172A] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition shadow-xs"
                >
                  <span>lucidargo.com</span>
                  <ArrowRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* User Profile Footer & Support */}
        <div className="border-t border-[#F1F4FA] p-3 space-y-2">
          {!narrow && (
            <div className="px-2 flex items-center justify-between text-[10px] text-slate-400 font-medium">
              <span className="inline-flex items-center gap-1.5 truncate">
                <Headphones className="h-3 w-3 text-[#6D28D9] shrink-0" />
                <span className="truncate">support@lucidargo.com</span>
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-600 font-bold shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Online
              </span>
            </div>
          )}

          <div className="flex items-center rounded-[5px] p-1.5 bg-[#F8FAFC] border border-[#EAEEF6] transition-all duration-300">
            <div className="shrink-0 mr-2.5">
              <Avatar name={user?.name || 'Rajesh D'} size="sm" />
            </div>
            <div
              className={cx(
                'min-w-0 flex-1 overflow-hidden transition-all duration-300 ease-in-out whitespace-nowrap',
                narrow ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[140px] opacity-100'
              )}
            >
              <p className="text-xs font-bold text-[#1E1B4B] truncate">{user?.name || 'Rajesh D'}</p>
              <p className="text-[10.5px] text-slate-500 font-medium truncate">{user?.role || 'Super Admin'}</p>
            </div>
            {!narrow && (
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                aria-label="Log out"
                title="Log out"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition shrink-0 cursor-pointer active:scale-95"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
          {narrow && (
            <button
              type="button"
              onClick={() => setShowLogoutModal(true)}
              aria-label="Log out"
              title="Log out"
              className="mt-1 w-full grid place-items-center h-9 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer active:scale-95"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1E1B4B]/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => !loggingOut && setShowLogoutModal(false)}
          />
          <div className="relative w-full max-w-sm bg-white rounded-[5px] shadow-2xl border border-[#EAEEF6] p-6 z-10 animate-in zoom-in-95 fade-in duration-200 font-sans">
            <div className="w-12 h-12 rounded-[5px] bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mx-auto mb-4 shadow-xs">
              <LogOut className="h-6 w-6 stroke-[2]" />
            </div>

            <div className="text-center">
              <h3 className="text-base font-extrabold text-[#1E1B4B] tracking-tight">
                Sign Out of Lucidargo CRM?
              </h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed font-medium">
                Are you sure you want to log out, <span className="font-bold text-slate-700">{user?.name || 'Rajesh D'}</span>? All your active session updates are preserved.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setShowLogoutModal(false)}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-[5px] transition cursor-pointer active:scale-95 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={loggingOut}
                onClick={handleConfirmLogout}
                className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-[5px] shadow-sm transition cursor-pointer active:scale-95 flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {loggingOut ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Log Out</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

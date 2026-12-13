import { useState } from 'react';
import {
  Building2, CreditCard, Save, CheckCircle2, Phone, Mail, MapPin,
  Smartphone, AlertCircle, Sparkles, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';

export default function Settings() {
  const { user } = useAuth();

  // ONLY 2 Requested Tabs: Profile & Organization, and SBI Bank & GPay Credentials
  const [activeTab, setActiveTab] = useState<'profile' | 'bank'>('profile');

  // Profile State (Synchronized with localStorage for Invoices)
  const [profile, setProfile] = useState(() => {
    const fallback = {
      name: user?.name || 'Mr. RAJESH D',
      email: user?.email && !/lucidrun|ravnex/i.test(user.email) ? user.email : 'accounts@lucidargo.com',
      phone: '8220025350',
      role: user?.role || 'Super Admin',
      companyName: 'LUCIDARGO TECHNOLOGIES PRIVATE LIMITED',
      tradeName: 'Lucidargo',
      website: 'lucidargo.com',
      address: 'K.S. Complex, Suppan Street, Allinagaram, Theni - 625531, Tamil Nadu',
      gstin: '33AAECR8890M1Z2',
      showGstin: true,
    };
    try {
      const stored = localStorage.getItem('leadflow_company_profile_v1');
      if (stored) {
        const parsed = JSON.parse(stored);
        const isLegacy = /lucidrun|ravnex/i.test(parsed.companyName || '') || /lucidrun|ravnex/i.test(parsed.tradeName || '');
        return {
          ...fallback,
          ...parsed,
          companyName: isLegacy ? fallback.companyName : parsed.companyName,
          tradeName: isLegacy ? fallback.tradeName : parsed.tradeName,
          email: /lucidrun|ravnex/i.test(parsed.email || '') ? fallback.email : (parsed.email || fallback.email),
          website: parsed.website || fallback.website,
          showGstin: parsed.showGstin !== undefined ? parsed.showGstin : true,
        };
      }
    } catch {}
    return fallback;
  });

  // Bank & Billing State (Pre-filled with exact SBI Passbook & GPay, synced with Invoices)
  const [bankConfig, setBankConfig] = useState(() => {
    try {
      const stored = localStorage.getItem('leadflow_bank_settings_v1');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.invoicePrefix === '#RVX-2026-' || parsed.invoicePrefix === '#LCG-2026-') parsed.invoicePrefix = 'LA-2026-';
        return parsed;
      }
    } catch {}
    return {
      accountHolder: 'Mr. RAJESH D',
      bankName: 'State Bank of India (SBI)',
      branch: 'Palanichettipatti (Code: 13834)',
      accountNumber: '35168190738',
      cifNumber: '88644801108',
      ifscCode: 'SBIN0013834',
      gpayNumber: '8220025350',
      gstin: '33AAECR8890M1Z2',
      invoicePrefix: 'LA-2026-',
      currency: 'INR (₹)',
      defaultTaxRate: '18% (CGST 9% + SGST 9%)',
    };
  });


  const toggleGstin = () => {
    const nextVal = profile.showGstin === false ? true : false;
    const updated = { ...profile, showGstin: nextVal };
    setProfile(updated);
    try {
      localStorage.setItem('leadflow_company_profile_v1', JSON.stringify(updated));
      window.dispatchEvent(new Event('storage'));
    } catch {}
    toast.success(nextVal ? 'GST layout enabled on invoice bills' : 'GST layout disabled on invoice bills');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('leadflow_company_profile_v1', JSON.stringify(profile));
      window.dispatchEvent(new Event('storage'));
    } catch {}
    toast.success('Organization profile updated and synced with Tax Invoices!');
  };

  const handleSaveBankConfig = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('leadflow_bank_settings_v1', JSON.stringify(bankConfig));
      window.dispatchEvent(new Event('storage'));
    } catch {}
    toast.success('SBI Bank & GPay credentials saved and synced with Invoices!');
  };

  return (
    <div className="space-y-6 font-sans select-none w-full pb-16">
      
      {/* ══════════════════════════════════════════════════════════
          TOP HEADER: WORKSPACE SETTINGS
      ══════════════════════════════════════════════════════════ */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#EAEEF6] pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E1B4B] tracking-tight">
            Workspace Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Manage your Lucidargo company profile and verified State Bank of India (SBI) / GPay billing credentials.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Invoice Synchronized &bull; Active</span>
          </span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          SETTINGS TAB NAVIGATION (2 Requested Tabs Only)
      ══════════════════════════════════════════════════════════ */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[5px] text-xs font-bold transition whitespace-nowrap cursor-pointer active:scale-95 ${
            activeTab === 'profile'
              ? 'bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-md shadow-violet-500/20'
              : 'bg-white text-slate-600 hover:bg-[#F5F3FF] hover:text-[#1E1B4B] border border-[#EAEEF6]'
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>Profile &amp; Organization</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('bank')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[5px] text-xs font-bold transition whitespace-nowrap cursor-pointer active:scale-95 ${
            activeTab === 'bank'
              ? 'bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-md shadow-violet-500/20'
              : 'bg-white text-slate-600 hover:bg-[#F5F3FF] hover:text-[#1E1B4B] border border-[#EAEEF6]'
          }`}
        >
          <CreditCard className="h-4 w-4" />
          <span>SBI Bank &amp; GPay Credentials</span>
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════
          TAB 1: PROFILE & ORGANIZATION
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <form onSubmit={handleSaveProfile} className="bg-white rounded-[5px] border border-[#EAEEF6] shadow-card p-6 space-y-6">
            
            {/* Header / Logo Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-[5px] bg-gradient-to-br from-[#F5F3FF] to-[#EEF2FF] border border-violet-200/80 p-2.5 flex items-center justify-center shadow-sm">
                  <img src="/Logo.png" alt="Lucidargo" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-[#1E1B4B] tracking-tight">
                    {profile.companyName}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {profile.tradeName} &bull; {profile.website || 'lucidargo.com'}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-1.5 text-[10.5px] font-bold text-[#6D28D9] bg-[#F5F3FF] px-2.5 py-0.5 rounded-full border border-violet-200">
                    <CheckCircle2 className="w-3 h-3 text-[#6D28D9]" />
                    <span>Auto-Synced with All Lucidargo Tax Invoices</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Input Fields Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Registered Legal Company Name (Printed on Invoices) *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={profile.companyName}
                    onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                    className="w-full h-10 px-3.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Trade / Brand Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={profile.tradeName}
                    onChange={(e) => setProfile({ ...profile, tradeName: e.target.value })}
                    className="w-full h-10 px-3.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Owner / Contact Person Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full h-10 px-3.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Official Billing Email (Printed on Invoices) *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full h-10 px-3.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700">
                    Company GSTIN Number *
                  </label>

                  {/* Little Toggle Button near GSTIN Number */}
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold ${profile.showGstin !== false ? 'text-[#0752F3]' : 'text-slate-400'}`}>
                      {profile.showGstin !== false ? 'GST Active' : 'GST Disabled'}
                    </span>
                    <button
                      type="button"
                      onClick={toggleGstin}
                      role="switch"
                      aria-checked={profile.showGstin !== false}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        profile.showGstin !== false ? 'bg-[#0752F3]' : 'bg-slate-300'
                      }`}
                      title={profile.showGstin !== false ? 'Turn OFF to hide GST layout in invoice bill' : 'Turn ON to show GST layout in invoice bill'}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                          profile.showGstin !== false ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={profile.gstin}
                    onChange={(e) => setProfile({ ...profile, gstin: e.target.value.toUpperCase() })}
                    placeholder="Enter GSTIN Number"
                    className={`w-full h-10 px-3.5 text-xs font-mono font-bold border rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition uppercase ${
                      profile.showGstin === false ? 'bg-slate-100/70 border-slate-200 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  />
                  {profile.showGstin === false && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9.5px] font-bold text-slate-500 bg-slate-200/90 px-2 py-0.5 rounded-[3px]">
                      HIDDEN ON INVOICES
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 font-medium">
                  {profile.showGstin !== false
                    ? '✓ GSTIN is visible and printed on all invoice bills.'
                    : '✕ GST layout disabled: GSTIN and GST tax rows will not appear on invoice bills.'}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Contact Phone &bull; GPay / PhonePe Number *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full h-10 px-3.5 text-xs font-bold font-mono bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  Registered Official Address (Printed on Invoices) *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={profile.address}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    className="w-full h-10 px-3.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                  />
                </div>
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-[11px] text-slate-400 font-medium">
                Changes saved here will automatically sync to Tax Invoices and Printouts.
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] hover:opacity-95 text-white text-xs font-black rounded-[5px] shadow-md shadow-violet-500/20 transition active:scale-95 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>SAVE PROFILE CHANGES</span>
              </button>
            </div>

          </form>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB 2: SBI BANK & GPAY CREDENTIALS
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'bank' && (
        <div className="space-y-6">
          <form onSubmit={handleSaveBankConfig} className="bg-white rounded-[5px] border border-[#EAEEF6] shadow-card p-6 space-y-6">
            
            {/* Bank Card Banner (Authentic SBI Passbook Details) */}
            <div className="p-4 rounded-[5px] bg-gradient-to-r from-blue-50 via-indigo-50/70 to-slate-50 border border-blue-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-[5px] bg-[#0052FF] text-white flex items-center justify-center font-black text-xl shadow-xs">
                  ₹
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    State Bank of India (SBI) &bull; Verified Bank Credentials
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Verified Merchant Settlement Account
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-[4px] border border-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Passbook Verified</span>
              </span>
            </div>

            {/* Bank Details Form Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
              
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Account Holder Name *
                </label>
                <input
                  type="text"
                  required
                  value={bankConfig.accountHolder}
                  onChange={(e) => setBankConfig({ ...bankConfig, accountHolder: e.target.value })}
                  className="w-full h-10 px-3.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Bank Name *
                </label>
                <input
                  type="text"
                  required
                  value={bankConfig.bankName}
                  onChange={(e) => setBankConfig({ ...bankConfig, bankName: e.target.value })}
                  className="w-full h-10 px-3.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  SBI Account Number *
                </label>
                <input
                  type="text"
                  required
                  value={bankConfig.accountNumber}
                  onChange={(e) => setBankConfig({ ...bankConfig, accountNumber: e.target.value })}
                  className="w-full h-10 px-3.5 text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  IFSC Code (RTGS / NEFT) *
                </label>
                <input
                  type="text"
                  required
                  value={bankConfig.ifscCode}
                  onChange={(e) => setBankConfig({ ...bankConfig, ifscCode: e.target.value.toUpperCase() })}
                  className="w-full h-10 px-3.5 text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  GPay / PhonePe Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={bankConfig.gpayNumber}
                  onChange={(e) => setBankConfig({ ...bankConfig, gpayNumber: e.target.value })}
                  className="w-full h-10 px-3.5 text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  CIF Number
                </label>
                <input
                  type="text"
                  value={bankConfig.cifNumber}
                  onChange={(e) => setBankConfig({ ...bankConfig, cifNumber: e.target.value })}
                  className="w-full h-10 px-3.5 text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Invoice Number Prefix
                </label>
                <input
                  type="text"
                  value={bankConfig.invoicePrefix}
                  onChange={(e) => setBankConfig({ ...bankConfig, invoicePrefix: e.target.value })}
                  className="w-full h-10 px-3.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Default Tax Rate
                </label>
                <input
                  type="text"
                  value={bankConfig.defaultTaxRate}
                  onChange={(e) => setBankConfig({ ...bankConfig, defaultTaxRate: e.target.value })}
                  className="w-full h-10 px-3.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-[5px] focus:bg-white focus:border-[#04267C] outline-none transition"
                />
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-[11px] text-slate-400 font-medium">
                Banking information is immediately synced to Invoice Printouts and View Drawer.
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#059669] to-[#10B981] hover:opacity-95 text-white text-xs font-black rounded-[5px] shadow-md transition active:scale-95 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>SAVE BANK CONFIGURATION</span>
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}

import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  User, Lock, Eye, EyeOff, ShieldCheck, Sparkles, Check, Key,
  ArrowRight, Activity, Users, FileText, Server, CreditCard, Shield,
  ChevronRight, CheckCircle2, Zap
} from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('1234');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      toast.success(`Signed in successfully as ${username}`);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Invalid username or password.');
      toast.error(err.message || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (u: string, p: string, roleTitle: string) => {
    setUsername(u);
    setPassword(p);
    setError('');
    toast.success(`Loaded ${roleTitle} credentials (${u})`);
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    toast('Operator Terminal Demo: Select any Quick Fill account below to sign in instantly.', {
      icon: '🔑',
      duration: 4000,
    });
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white font-sans select-none overflow-x-hidden">

      {/* ══════════════════════════════════════════════════════════
          LEFT SIDE: AUTHENTICATION DETAILS & FORM (Clean, 5px Radius)
      ══════════════════════════════════════════════════════════ */}
      <div className="w-full lg:w-[48%] xl:w-[45%] min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-white z-10">
        
        {/* Top Brand Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Lucidargo Official Logo Badge */}
            <div className="w-11 h-11 rounded-[5px] bg-gradient-to-br from-[#F5F3FF] to-[#EEF2FF] border border-violet-200/80 p-1.5 shadow-sm flex items-center justify-center">
              <img src="/Logo.png" alt="Lucidargo" className="w-full h-full object-contain" />
            </div>

            <div>
              <div className="text-xl font-black text-[#1E1B4B] leading-none tracking-tight">
                Lucid<span className="bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent">argo</span>
              </div>
              <p className="text-[9.5px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                ENTERPRISE CRM &amp; BILLING TERMINAL
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[5px] text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Terminal Online</span>
          </span>
        </div>

        {/* Center: Sign In Form Box */}
        <div className="my-auto py-8 max-w-md w-full mx-auto">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Sign In
            </h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              Enter your operator credentials to access your unified CRM workspace.
            </p>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-[5px] font-medium animate-in fade-in duration-200">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            
            {/* Username / Staff ID */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="username">
                Username / Staff ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  required
                  className="w-full h-11 pl-10 pr-3.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-[5px] placeholder:text-slate-400 font-semibold text-slate-800 focus:border-[#0752F3] focus:ring-2 focus:ring-blue-100 focus:outline-none transition shadow-2xs"
                />
              </div>
            </div>

            {/* Password with Eye Toggle */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="w-full h-11 pl-10 pr-10 text-xs sm:text-sm bg-white border border-slate-200 rounded-[5px] placeholder:text-slate-400 font-semibold text-slate-800 focus:border-[#0752F3] focus:ring-2 focus:ring-blue-100 focus:outline-none transition shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-600 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-[#0752F3] rounded-[3px] border-slate-300 focus:ring-blue-400"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs font-bold text-[#0752F3] hover:text-[#04267C] transition cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-gradient-to-r from-[#4F46E5] via-[#6D28D9] to-[#7C3AED] hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider rounded-[5px] shadow-md shadow-violet-500/20 transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In to Terminal</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Fill Credentials (Admin, Vino, Sara, Deepak) */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>QUICK OPERATOR ACCESS:</span>
              </span>
              <span className="text-[10px] text-slate-400 font-bold">1-Click Fill</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {/* Admin / Owner */}
              <button
                type="button"
                onClick={() => handleQuickFill('admin', '1234', 'Super Admin')}
                className="p-2.5 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 rounded-[5px] text-left transition cursor-pointer group shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 text-[11px] group-hover:text-[#04267C]">Rajesh D</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 bg-blue-100 text-blue-800 rounded-[3px]">Admin</span>
                </div>
                <div className="text-[10.5px] font-mono text-slate-500 mt-0.5">admin / 1234</div>
              </button>

              {/* Vino - Creative Designer */}
              <button
                type="button"
                onClick={() => handleQuickFill('vino', '5566', 'Creative Designer')}
                className="p-2.5 bg-slate-50 hover:bg-purple-50/70 border border-slate-200 hover:border-purple-300 rounded-[5px] text-left transition cursor-pointer group shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 text-[11px] group-hover:text-purple-700">Vino</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 bg-purple-100 text-purple-800 rounded-[3px]">Designer</span>
                </div>
                <div className="text-[10.5px] font-mono text-slate-500 mt-0.5">vino / 5566</div>
              </button>

              {/* Sara - Creative Designer */}
              <button
                type="button"
                onClick={() => handleQuickFill('sara', '7788', 'Creative Designer')}
                className="p-2.5 bg-slate-50 hover:bg-purple-50/70 border border-slate-200 hover:border-purple-300 rounded-[5px] text-left transition cursor-pointer group shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 text-[11px] group-hover:text-purple-700">Sara</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 bg-purple-100 text-purple-800 rounded-[3px]">Designer</span>
                </div>
                <div className="text-[10.5px] font-mono text-slate-500 mt-0.5">sara / 7788</div>
              </button>

              {/* Deepak - Staff */}
              <button
                type="button"
                onClick={() => handleQuickFill('deepak', '2244', 'Store Staff')}
                className="p-2.5 bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 rounded-[5px] text-left transition cursor-pointer group shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 text-[11px] group-hover:text-emerald-700">Deepak S</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded-[3px]">Staff</span>
                </div>
                <div className="text-[10.5px] font-mono text-slate-500 mt-0.5">deepak / 2244</div>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Security Badges */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>256-Bit SSL Encrypted &bull; Authorized Operator Terminal</span>
          </div>
          <span>v2.6.4</span>
        </div>

      </div>

      {/* ══════════════════════════════════════════════════════════
          RIGHT SIDE: DYNAMIC MODERN ANIMATED SHOWCASE
      ══════════════════════════════════════════════════════════ */}
      <div className="w-full lg:w-[52%] xl:w-[55%] min-h-screen bg-gradient-to-br from-[#0F0B29] via-[#1E1B4B] to-[#3B0764] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden select-none">
        
        {/* Ambient Glowing Floating Orbs with CSS Animations */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#7C3AED]/25 rounded-full blur-3xl pointer-events-none animate-float-slow" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#4F46E5]/25 rounded-full blur-3xl pointer-events-none animate-float-reverse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#A855F7]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header Pill Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[5px] bg-white/10 backdrop-blur-md border border-white/15 text-xs font-bold text-violet-200">
            <Sparkles className="h-3.5 w-3.5 text-[#C084FC]" />
            <span>Lucidargo Unified Cloud Suite · lucidargo.com</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>SLA 99.98% High Availability</span>
          </div>
        </div>

        {/* Center Dynamic Showcase & Animated Feature Cards */}
        <div className="relative z-10 my-auto py-10 space-y-8">
          
          <div className="space-y-3 max-w-xl">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
              Intelligent CRM, Seamless Billing &amp; Cloud Automation.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
              Empower your creative and sales teams with automated deal pipelines, verified SBI &amp; GPay tax invoicing, and proactive renewal monitoring.
            </p>
          </div>

          {/* 3 Interactive Highlight Cards with 5px Radius */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Card 1: Leads Flow */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 p-5 rounded-[5px] hover:bg-white/15 transition-all duration-300 hover:scale-[1.02] group shadow-lg">
              <div className="w-10 h-10 rounded-[5px] bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-cyan-300 mb-3 group-hover:bg-blue-500/30 transition">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-extrabold text-white tracking-wide">
                Leads Flow
              </h3>
              <p className="text-[11.5px] text-slate-300 mt-1 leading-relaxed">
                Role-based lead isolation, visual kanban pipeline, and smart conversion tracking.
              </p>
              <div className="mt-3 flex items-center gap-1 text-[10px] font-bold text-cyan-300 uppercase">
                <span>Active Pipeline</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>

            {/* Card 2: SBI Billing */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 p-5 rounded-[5px] hover:bg-white/15 transition-all duration-300 hover:scale-[1.02] group shadow-lg">
              <div className="w-10 h-10 rounded-[5px] bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 mb-3 group-hover:bg-emerald-500/30 transition">
                <CreditCard className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-extrabold text-white tracking-wide">
                SBI &amp; GST Invoicing
              </h3>
              <p className="text-[11.5px] text-slate-300 mt-1 leading-relaxed">
                Real-time tax billing, instant 1-click window print, and synced SBI/GPay payments.
              </p>
              <div className="mt-3 flex items-center gap-1 text-[10px] font-bold text-emerald-300 uppercase">
                <span>100% Tax Compliant</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>

            {/* Card 3: Fluid Stack */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 p-5 rounded-[5px] hover:bg-white/15 transition-all duration-300 hover:scale-[1.02] group shadow-lg">
              <div className="w-10 h-10 rounded-[5px] bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300 mb-3 group-hover:bg-purple-500/30 transition">
                <Server className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-extrabold text-white tracking-wide">
                Fluid Stack Telemetry
              </h3>
              <p className="text-[11.5px] text-slate-300 mt-1 leading-relaxed">
                Automated domain, SSL, and cloud renewal radar with real-time server heartbeat.
              </p>
              <div className="mt-3 flex items-center gap-1 text-[10px] font-bold text-purple-300 uppercase">
                <span>Telemetry Radar</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>

          </div>

          {/* 4 Bottom Metric Stats Boxes (Strict 5px Radius) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            
            <div className="stats-box bg-white/5 border border-white/10 p-3.5 rounded-[5px] backdrop-blur-xs">
              <div className="text-xl sm:text-2xl font-black text-cyan-300 font-sans tracking-tight">64+</div>
              <div className="text-[10px] font-bold text-slate-300 uppercase tracking-wider mt-0.5">Active Leads</div>
            </div>

            <div className="stats-box bg-white/5 border border-white/10 p-3.5 rounded-[5px] backdrop-blur-xs">
              <div className="text-xl sm:text-2xl font-black text-emerald-300 font-sans tracking-tight">₹7.5L</div>
              <div className="text-[10px] font-bold text-slate-300 uppercase tracking-wider mt-0.5">Pipeline Value</div>
            </div>

            <div className="stats-box bg-white/5 border border-white/10 p-3.5 rounded-[5px] backdrop-blur-xs">
              <div className="text-xl sm:text-2xl font-black text-purple-300 font-sans tracking-tight">100%</div>
              <div className="text-[10px] font-bold text-slate-300 uppercase tracking-wider mt-0.5">GST Invoiced</div>
            </div>

            <div className="stats-box bg-white/5 border border-white/10 p-3.5 rounded-[5px] backdrop-blur-xs">
              <div className="text-xl sm:text-2xl font-black text-amber-300 font-sans tracking-tight">0s</div>
              <div className="text-[10px] font-bold text-slate-300 uppercase tracking-wider mt-0.5">Sync Delay</div>
            </div>

          </div>

        </div>

        {/* Right Bottom Copyright */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-4 border-t border-white/10 text-xs text-slate-400">
          <div>
            &copy; 2026 Lucidargo Technologies Private Limited &bull; lucidargo.com
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <span>Privacy Policy</span>
            <span>&bull;</span>
            <span>Terms of Service</span>
            <span>&bull;</span>
            <span>Support Desk</span>
          </div>
        </div>

      </div>

    </div>
  );
}

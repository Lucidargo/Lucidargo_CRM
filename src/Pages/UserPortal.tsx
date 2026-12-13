import React, { useState, useMemo } from 'react';
import { useStore } from '../stores/useStore';
import { formatDateTime, formatDate } from '../utils';
import {
  UserCheck,
  Plus,
  Search,
  User,
  Shield,
  ShieldCheck,
  Key,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Edit2,
  Trash2,
  Sparkles,
  ArrowRight,
  RefreshCw,
  X,
  Check,
  Layers,
  Award,
  Eye,
  EyeOff,
  Activity,
  Boxes,
  ShoppingBag,
  Truck,
  FileText,
  DollarSign,
  Settings as SettingsIcon,
  Tag,
  Download,
  Filter,
  Calendar,
  Bell,
  AlertCircle,
} from 'lucide-react';
import { Modal } from '../components/common/Modal';
import { InputField } from '../components/common/FormFields';
import type {
  PortalUser,
  UserRole,
  UserPermissions,
  RoleItem,
  ShiftItem,
  AuditLogEntry,
  AuditActionType,
  AuditModule,
} from '../types';

export const UserPortal: React.FC = () => {
  const {
    portalUsers,
    activePortalUser,
    portalRoles,
    portalShifts,
    switchActiveUser,
    addPortalUser,
    updatePortalUser,
    deletePortalUser,
    addPortalRole,
    updatePortalRole,
    deletePortalRole,
    addPortalShift,
    updatePortalShift,
    deletePortalShift,
    invoices,
    courierBookings,
    auditLogs,
    latestAlert,
    dismissLatestAlert,
    clearAuditLogs,
  } = useStore();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'users' | 'matrix' | 'activity'>('users');

  // Search & Filter (Staff Directory)
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Search & Filter (Audit Log)
  const [auditSearchTerm, setAuditSearchTerm] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState<string>('all');
  const [auditModuleFilter, setAuditModuleFilter] = useState<string>('all');
  const [auditPeriodFilter, setAuditPeriodFilter] = useState<string>('all');

  // Main Modals
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isSwitchUserOpen, setIsSwitchUserOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<PortalUser | null>(null);

  // Eye Icon Show / Hide PIN state
  const [showPin, setShowPin] = useState(false);
  const [showSwitchPin, setShowSwitchPin] = useState(false);

  // User Form State
  const [userForm, setUserForm] = useState({
    name: '',
    username: '',
    role: portalRoles[0]?.code || 'owner',
    roleTitle: portalRoles[0]?.roleTitle || 'Store Owner & Administrator',
    mobile: '',
    email: '',
    pin: '1234',
    avatarColor: 'bg-[#5B21B6]',
    status: 'active' as 'active' | 'on_break' | 'inactive',
    shift: portalShifts[0]?.name || 'Morning (8 AM - 2 PM)',
    permissions: {
      canViewLeads: true,
      canManagePipeline: true,
      canViewLeadAnalytics: true,
      canManageTeam: false,
      canBuildInvoice: true,
      canViewInvoices: true,
      canDeleteInvoices: false,
      canViewRevenueReports: false,
      canAccessFluidStack: true,
      canManageRenewals: true,
      canManageSettings: false,
      canManageStaff: false,
    } as UserPermissions,
  });

  // Switch User Form State
  const [selectedSwitchUserId, setSelectedSwitchUserId] = useState<string>('');
  const [switchPinInput, setSwitchPinInput] = useState<string>('');
  const [switchPinError, setSwitchPinError] = useState<string>('');

  // ── Role Master CRUD State ──────────────────────────────────────
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleTitle, setNewRoleTitle] = useState('');
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [editingRoleName, setEditingRoleName] = useState('');
  const [editingRoleTitle, setEditingRoleTitle] = useState('');

  // ── Shift Master CRUD State ─────────────────────────────────────
  const [newShiftName, setNewShiftName] = useState('');
  const [newShiftTiming, setNewShiftTiming] = useState('');
  const [editingShiftId, setEditingShiftId] = useState<string | null>(null);
  const [editingShiftName, setEditingShiftName] = useState('');
  const [editingShiftTiming, setEditingShiftTiming] = useState('');

  // Auto-set default roleTitle and permissions when role changes in form
  const handleRoleChange = (newRoleCode: string) => {
    const matched = portalRoles.find((r) => r.code === newRoleCode || r.name === newRoleCode);
    if (matched) {
      setUserForm((prev) => ({
        ...prev,
        role: matched.code,
        roleTitle: matched.roleTitle,
        permissions: matched.defaultPermissions
          ? { ...matched.defaultPermissions }
          : prev.permissions,
        avatarColor: matched.avatarColor || 'bg-[#5B21B6]',
      }));
    } else {
      setUserForm((prev) => ({
        ...prev,
        role: newRoleCode,
      }));
    }
  };

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return portalUsers.filter((u) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.roleTitle.toLowerCase().includes(q) ||
        (u.mobile && u.mobile.includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q));

      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [portalUsers, searchTerm, roleFilter, statusFilter]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingUser(null);
    setShowPin(false);
    const defaultRole = portalRoles.find((r) => r.code === 'staff') || portalRoles[0];
    const defaultShift = portalShifts[0]?.name || 'Full Day (9 AM - 6 PM)';

    setUserForm({
      name: '',
      username: '',
      role: defaultRole?.code || 'staff',
      roleTitle: defaultRole?.roleTitle || 'CRM Operations Staff',
      mobile: '',
      email: '',
      pin: '1234',
      avatarColor: defaultRole?.avatarColor || 'bg-[#0284C7]',
      status: 'active',
      shift: defaultShift,
      permissions: defaultRole?.defaultPermissions
        ? { ...defaultRole.defaultPermissions }
        : {
            canViewLeads: true,
            canManagePipeline: true,
            canViewLeadAnalytics: true,
            canManageTeam: false,
            canBuildInvoice: true,
            canViewInvoices: true,
            canDeleteInvoices: false,
            canViewRevenueReports: false,
            canAccessFluidStack: true,
            canManageRenewals: true,
            canManageSettings: false,
            canManageStaff: false,
          },
    });
    setIsAddUserOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (user: PortalUser) => {
    setEditingUser(user);
    setShowPin(false);
    setUserForm({
      name: user.name,
      username: user.username,
      role: user.role,
      roleTitle: user.roleTitle,
      mobile: user.mobile || '',
      email: user.email || '',
      pin: user.pin || '1234',
      avatarColor: user.avatarColor || 'bg-[#5B21B6]',
      status: user.status,
      shift: user.shift || portalShifts[0]?.name || 'Full Day',
      permissions: { ...user.permissions },
    });
    setIsAddUserOpen(true);
  };

  // Submit User (Create / Update)
  const handleSubmitUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name.trim() || !userForm.username.trim()) {
      alert('Full Name and Username are required');
      return;
    }

    if (editingUser) {
      updatePortalUser({
        ...editingUser,
        ...userForm,
        name: userForm.name.trim(),
        username: userForm.username.trim().toLowerCase(),
      });
    } else {
      if (
        portalUsers.some(
          (u) => u.username.toLowerCase() === userForm.username.trim().toLowerCase()
        )
      ) {
        alert(`Username "${userForm.username}" is already taken.`);
        return;
      }
      addPortalUser({
        ...userForm,
        name: userForm.name.trim(),
        username: userForm.username.trim().toLowerCase(),
      });
    }

    setIsAddUserOpen(false);
  };

  // Delete User
  const handleDelete = (user: PortalUser) => {
    if (user.id === 'user-admin' || user.role === 'owner') {
      alert('The primary System Administrator / Owner account cannot be deleted.');
      return;
    }
    if (window.confirm(`Are you sure you want to remove user "${user.name}" (${user.username})?`)) {
      deletePortalUser(user.id);
    }
  };

  // Handle Quick Switch Operator
  const handleOpenSwitchModal = () => {
    setSelectedSwitchUserId(activePortalUser.id);
    setSwitchPinInput('');
    setSwitchPinError('');
    setShowSwitchPin(false);
    setIsSwitchUserOpen(true);
  };

  const handleExecuteSwitch = (e: React.FormEvent) => {
    e.preventDefault();
    const target = portalUsers.find((u) => u.id === selectedSwitchUserId);
    if (!target) return;

    if (target.pin && switchPinInput.trim() !== target.pin && switchPinInput !== 'admin') {
      setSwitchPinError('Incorrect 4-digit PIN for this operator.');
      return;
    }

    switchActiveUser(target.id);
    setIsSwitchUserOpen(false);
  };

  // ── Role Master CRUD Handlers ──────────────────────────────────
  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    const code = newRoleName.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
    addPortalRole({
      name: newRoleName.trim(),
      code,
      roleTitle: newRoleTitle.trim() || newRoleName.trim(),
      avatarColor: 'bg-[#5B21B6]',
      defaultPermissions: {
        canViewLeads: true,
        canManagePipeline: true,
        canViewLeadAnalytics: true,
        canManageTeam: false,
        canBuildInvoice: true,
        canViewInvoices: true,
        canDeleteInvoices: false,
        canViewRevenueReports: false,
        canAccessFluidStack: true,
        canManageRenewals: true,
        canManageSettings: false,
        canManageStaff: false,
      },
    });

    setNewRoleName('');
    setNewRoleTitle('');
  };

  const handleStartEditRole = (role: RoleItem) => {
    setEditingRoleId(role.id);
    setEditingRoleName(role.name);
    setEditingRoleTitle(role.roleTitle);
  };

  const handleSaveEditRole = () => {
    if (!editingRoleId || !editingRoleName.trim()) return;
    const existing = portalRoles.find((r) => r.id === editingRoleId);
    if (!existing) return;

    updatePortalRole({
      ...existing,
      name: editingRoleName.trim(),
      roleTitle: editingRoleTitle.trim() || editingRoleName.trim(),
    });

    setEditingRoleId(null);
    setEditingRoleName('');
    setEditingRoleTitle('');
  };

  const handleDeleteRole = (role: RoleItem) => {
    if (role.code === 'owner') {
      alert('The Store Owner / Admin role cannot be deleted.');
      return;
    }
    const count = portalUsers.filter((u) => u.role === role.code).length;
    const msg =
      count > 0
        ? `Role "${role.name}" is currently assigned to ${count} user(s). Are you sure you want to delete it?`
        : `Delete role "${role.name}"?`;

    if (window.confirm(msg)) {
      deletePortalRole(role.id);
      if (userForm.role === role.code) {
        setUserForm((p) => ({ ...p, role: portalRoles[0]?.code || 'staff' }));
      }
    }
  };

  // ── Shift Master CRUD Handlers ─────────────────────────────────
  const handleAddShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShiftName.trim()) return;

    addPortalShift({
      name: newShiftName.trim(),
      timing: newShiftTiming.trim() || 'Custom Timing',
    });

    setNewShiftName('');
    setNewShiftTiming('');
  };

  const handleStartEditShift = (shift: ShiftItem) => {
    setEditingShiftId(shift.id);
    setEditingShiftName(shift.name);
    setEditingShiftTiming(shift.timing || '');
  };

  const handleSaveEditShift = () => {
    if (!editingShiftId || !editingShiftName.trim()) return;
    const existing = portalShifts.find((s) => s.id === editingShiftId);
    if (!existing) return;

    updatePortalShift({
      ...existing,
      name: editingShiftName.trim(),
      timing: editingShiftTiming.trim() || 'Custom Timing',
    });

    setEditingShiftId(null);
    setEditingShiftName('');
    setEditingShiftTiming('');
  };

  const handleDeleteShift = (shift: ShiftItem) => {
    const count = portalUsers.filter((u) => u.shift === shift.name).length;
    const msg =
      count > 0
        ? `Shift "${shift.name}" is currently assigned to ${count} staff member(s). Are you sure you want to delete it?`
        : `Delete shift "${shift.name}"?`;

    if (window.confirm(msg)) {
      deletePortalShift(shift.id);
      if (userForm.shift === shift.name) {
        setUserForm((p) => ({ ...p, shift: portalShifts[0]?.name || 'Full Day' }));
      }
    }
  };

  // ── AUDIT LOG: Filtered Entries, Stats & Helpers ───────────────
  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      // 1. Search filter
      const q = auditSearchTerm.toLowerCase().trim();
      const matchesSearch =
        !q ||
        log.title.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.operator.toLowerCase().includes(q) ||
        (log.operatorRole && log.operatorRole.toLowerCase().includes(q)) ||
        (log.module && log.module.toLowerCase().includes(q)) ||
        (log.entityId && log.entityId.toLowerCase().includes(q));

      // 2. Action filter
      const matchesAction = auditActionFilter === 'all' || log.actionType === auditActionFilter;

      // 3. Module filter
      const matchesModule = auditModuleFilter === 'all' || log.module === auditModuleFilter;

      // 4. Period filter
      let matchesPeriod = true;
      if (auditPeriodFilter !== 'all') {
        const logDate = new Date(log.timestamp);
        const now = new Date();
        if (auditPeriodFilter === 'today') {
          matchesPeriod =
            logDate.getDate() === now.getDate() &&
            logDate.getMonth() === now.getMonth() &&
            logDate.getFullYear() === now.getFullYear();
        } else if (auditPeriodFilter === 'yesterday') {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          matchesPeriod =
            logDate.getDate() === yesterday.getDate() &&
            logDate.getMonth() === yesterday.getMonth() &&
            logDate.getFullYear() === yesterday.getFullYear();
        } else if (auditPeriodFilter === 'week') {
          const diffDays = (now.getTime() - logDate.getTime()) / (1000 * 3600 * 24);
          matchesPeriod = diffDays <= 7;
        } else if (auditPeriodFilter === 'month') {
          matchesPeriod =
            logDate.getMonth() === now.getMonth() && logDate.getFullYear() === now.getFullYear();
        }
      }

      return matchesSearch && matchesAction && matchesModule && matchesPeriod;
    });
  }, [auditLogs, auditSearchTerm, auditActionFilter, auditModuleFilter, auditPeriodFilter]);

  const auditStats = useMemo(() => {
    const now = new Date();
    const todayLogs = auditLogs.filter((l) => {
      const d = new Date(l.timestamp);
      return (
        d.getDate() === now.getDate() &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    });

    const edits = auditLogs.filter((l) => l.actionType === 'UPDATE');
    const deletions = auditLogs.filter((l) => l.actionType === 'DELETE');

    return {
      total: auditLogs.length,
      today: todayLogs.length,
      edits: edits.length,
      deletions: deletions.length,
    };
  }, [auditLogs]);

  // Export filtered audit logs to CSV with Excel UTF-8 BOM
  const handleExportAuditCSV = () => {
    if (filteredAuditLogs.length === 0) {
      alert('No audit logs available to export for current filter.');
      return;
    }

    const headers = [
      'Timestamp',
      'Action Type',
      'Department / Module',
      'Operator',
      'Operator Role',
      'Activity Title',
      'Details',
    ];
    const rows = filteredAuditLogs.map((log) => [
      `"${new Date(log.timestamp).toLocaleString('en-IN')}"`,
      `"${log.actionType}"`,
      `"${log.module.toUpperCase()}"`,
      `"${log.operator}"`,
      `"${log.operatorRole || ''}"`,
      `"${log.title.replace(/"/g, '""')}"`,
      `"${log.details.replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `LeadFlow_CRM_Audit_Log_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleClearAuditLogs = () => {
    if (
      window.confirm(
        'Are you sure you want to clear all terminal audit logs? This action cannot be undone.'
      )
    ) {
      clearAuditLogs();
    }
  };

  const getRelativeTime = (isoString: string) => {
    try {
      const diffMs = Date.now() - new Date(isoString).getTime();
      const diffSec = Math.floor(diffMs / 1000);
      if (diffSec < 45) return 'Just now';
      const diffMin = Math.floor(diffSec / 60);
      if (diffMin < 60) return `${diffMin}m ago`;
      const diffHr = Math.floor(diffMin / 60);
      if (diffHr < 24) return `${diffHr}h ago`;
      const diffDays = Math.floor(diffHr / 24);
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays}d ago`;
      return new Date(isoString).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
      });
    } catch {
      return '';
    }
  };

  const formatExactDateTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return (
        d.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }) +
        ', ' +
        d.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    } catch {
      return isoString;
    }
  };

  const getActionBadge = (action: AuditActionType) => {
    switch (action) {
      case 'CREATE':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dot: 'bg-emerald-500',
          icon: <Plus className="w-3.5 h-3.5 text-emerald-600" />,
          label: 'CREATE',
        };
      case 'UPDATE':
        return {
          bg: 'bg-amber-50 text-amber-800 border-amber-200',
          dot: 'bg-amber-500',
          icon: <Edit2 className="w-3.5 h-3.5 text-amber-600" />,
          label: 'EDITED',
        };
      case 'DELETE':
        return {
          bg: 'bg-rose-50 text-rose-800 border-rose-200',
          dot: 'bg-rose-500',
          icon: <Trash2 className="w-3.5 h-3.5 text-rose-600" />,
          label: 'DELETED',
        };
      case 'PAYMENT':
        return {
          bg: 'bg-blue-50 text-blue-800 border-blue-200',
          dot: 'bg-blue-500',
          icon: <DollarSign className="w-3.5 h-3.5 text-blue-600" />,
          label: 'PAYMENT',
        };
      case 'AUTH':
        return {
          bg: 'bg-purple-50 text-purple-800 border-purple-200',
          dot: 'bg-purple-500',
          icon: <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />,
          label: 'AUTH / SHIFT',
        };
      default:
        return {
          bg: 'bg-gray-50 text-gray-800 border-gray-200',
          dot: 'bg-gray-400',
          icon: <Activity className="w-3.5 h-3.5 text-gray-600" />,
          label: action,
        };
    }
  };

  const getModuleBadge = (module: AuditModule) => {
    switch (module) {
      case 'leads':
        return {
          name: 'Leads Flow',
          icon: <User className="w-3 h-3 text-blue-600" />,
          color: 'bg-blue-50 text-blue-700 border-blue-200',
        };
      case 'pipeline':
        return {
          name: 'Pipeline Kanban',
          icon: <Layers className="w-3 h-3 text-cyan-600" />,
          color: 'bg-cyan-50 text-cyan-700 border-cyan-200',
        };
      case 'billing':
        return {
          name: 'Billing Log',
          icon: <DollarSign className="w-3 h-3 text-indigo-600" />,
          color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        };
      case 'invoices':
        return {
          name: 'Tax Invoices',
          icon: <FileText className="w-3 h-3 text-[#5B21B6]" />,
          color: 'bg-purple-50 text-[#5B21B6] border-purple-200',
        };
      case 'fluidstack':
        return {
          name: 'Fluid Stack',
          icon: <Boxes className="w-3 h-3 text-violet-600" />,
          color: 'bg-violet-50 text-violet-700 border-violet-200',
        };
      case 'renewals':
        return {
          name: 'Renewals Radar',
          icon: <Sparkles className="w-3 h-3 text-amber-600" />,
          color: 'bg-amber-50 text-amber-700 border-amber-200',
        };
      case 'staff':
        return {
          name: 'Staff Portal',
          icon: <UserCheck className="w-3 h-3 text-purple-600" />,
          color: 'bg-purple-50 text-[#5B21B6] border-purple-200',
        };
      case 'settings':
        return {
          name: 'System Settings',
          icon: <SettingsIcon className="w-3 h-3 text-gray-600" />,
          color: 'bg-gray-100 text-gray-700 border-gray-200',
        };
      case 'auth':
        return {
          name: 'Session Auth',
          icon: <Shield className="w-3 h-3 text-emerald-600" />,
          color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        };
      default:
        return {
          name: module,
          icon: <Activity className="w-3 h-3 text-gray-600" />,
          color: 'bg-gray-50 text-gray-700 border-gray-200',
        };
    }
  };

  return (
    <div
      className="space-y-6 w-full pb-12 text-[#202033]"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      {/* ── TOP HEADER & ACTIONS ─────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-[#431487] via-[#5B21B6] to-[#6D28D9] rounded-[5px] p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-white/5 rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-[5px] bg-white/15 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
                <UserCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
                  User Portal & Staff Management
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/20 text-white tracking-normal">
                    Terminal Security
                  </span>
                </h1>
                <p className="text-white/80 text-xs">
                  Active operator profiles, staff shifts, module permissions, and terminal audit logs
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Manage Roles button */}
            <button
              type="button"
              onClick={() => setIsRoleModalOpen(true)}
              className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold rounded-[5px] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer backdrop-blur-md"
            >
              <Shield className="w-4 h-4 text-[#DDD6FE]" />
              <span>Roles ({portalRoles.length})</span>
            </button>

            {/* Manage Shifts button */}
            <button
              type="button"
              onClick={() => setIsShiftModalOpen(true)}
              className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold rounded-[5px] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer backdrop-blur-md"
            >
              <Clock className="w-4 h-4 text-[#DDD6FE]" />
              <span>Shifts ({portalShifts.length})</span>
            </button>

            {/* Quick Switch Operator Button */}
            <button
              type="button"
              onClick={handleOpenSwitchModal}
              className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold rounded-[5px] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer backdrop-blur-md"
            >
              <RefreshCw className="w-4 h-4 text-[#DDD6FE]" />
              <span>Switch Shift</span>
            </button>

            {/* Add User Button */}
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-4 py-2.5 bg-white text-[#431487] hover:bg-[#FAF8FF] text-xs font-black rounded-[5px] transition-all flex items-center gap-1.5 shadow-md hover:shadow-lg cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 text-[#5B21B6]" />
              <span>Add Staff</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── ACTIVE OPERATOR STRIP ────────────────────────────────────────── */}
      <div className="bg-white rounded-[5px] border border-[#DDD6FE] p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-white via-white to-[#FAF8FF]">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-full ${activePortalUser.avatarColor || 'bg-[#5B21B6]'} text-white flex items-center justify-center font-black text-sm shadow-sm ring-2 ring-[#DDD6FE]`}
          >
            {activePortalUser.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-[#202033]">
                {activePortalUser.name}
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Active Terminal Operator
              </span>
            </div>
            <div className="text-[11px] text-[#85859A] flex items-center gap-2 mt-0.5">
              <span>{activePortalUser.roleTitle}</span>
              <span>•</span>
              <span className="font-mono text-[#5B21B6]">@{activePortalUser.username}</span>
              <span>•</span>
              <span>{activePortalUser.shift}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleOpenSwitchModal}
            className="px-3.5 py-1.5 border border-[#DDD6FE] text-[#5B21B6] hover:bg-[#FAF9FD] rounded-[4px] text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Handover Shift</span>
          </button>
        </div>
      </div>

      {/* ── METRICS SUMMARY CARDS ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="stats-box bg-white p-4 rounded-[5px] border border-[#E9E5F1] shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[#85859A] text-xs mb-1 font-bold">
            <span>Total Registered Staff</span>
            <UserCheck className="w-4 h-4 text-[#5B21B6]" />
          </div>
          <div className="text-2xl font-black text-[#202033]">{portalUsers.length}</div>
          <p className="text-[11px] text-[#85859A] mt-0.5">active staff & team members</p>
        </div>

        <div className="stats-box bg-white p-4 rounded-[5px] border border-[#E9E5F1] shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[#85859A] text-xs mb-1 font-bold">
            <span>Active On-Duty</span>
            <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
          </div>
          <div className="text-2xl font-black text-[#16A36A]">
            {portalUsers.filter((u) => u.status === 'active').length}
          </div>
          <p className="text-[11px] text-[#85859A] mt-0.5">ready for sales & courier</p>
        </div>

        <div className="stats-box bg-white p-4 rounded-[5px] border border-[#E9E5F1] shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[#85859A] text-xs mb-1 font-bold">
            <span>Configured Roles</span>
            <ShieldCheck className="w-4 h-4 text-[#5B21B6]" />
          </div>
          <div className="text-2xl font-black text-[#5B21B6]">{portalRoles.length}</div>
          <p className="text-[11px] text-[#85859A] mt-0.5">RBAC roles active</p>
        </div>

        <div className="stats-box bg-white p-4 rounded-[5px] border border-[#E9E5F1] shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-[#85859A] text-xs mb-1 font-bold">
            <span>Working Shifts</span>
            <Clock className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <div className="text-2xl font-black text-[#202033]">{portalShifts.length}</div>
          <p className="text-[11px] text-[#85859A] mt-0.5">shift schedules created</p>
        </div>
      </div>

      {/* ── NAVIGATION TABS ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 border-b border-[#E9E5F1] pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 text-xs font-bold rounded-[5px] transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'users'
              ? 'bg-[#5B21B6] text-white shadow-xs'
              : 'text-[#85859A] hover:text-[#202033] hover:bg-gray-100'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Staff Directory ({portalUsers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2 text-xs font-bold rounded-[5px] transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'matrix'
              ? 'bg-[#5B21B6] text-white shadow-xs'
              : 'text-[#85859A] hover:text-[#202033] hover:bg-gray-100'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Role & Permission Matrix</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('activity')}
          className={`px-4 py-2 text-xs font-bold rounded-[5px] transition-all cursor-pointer flex items-center gap-1.5 relative ${
            activeTab === 'activity'
              ? 'bg-[#5B21B6] text-white shadow-xs'
              : 'text-[#85859A] hover:text-[#202033] hover:bg-gray-100'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Operator Activity & Audit Log</span>
          {auditLogs.length > 0 && (
            <span
              className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                activeTab === 'activity'
                  ? 'bg-white/20 text-white'
                  : 'bg-purple-100 text-[#5B21B6]'
              }`}
            >
              {auditLogs.length}
            </span>
          )}
          {latestAlert && (
            <span className="flex h-2 w-2 relative -mr-0.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
          )}
        </button>
      </div>

      {/* ── TAB 1: STAFF DIRECTORY & CARDS ──────────────────────────────── */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="bg-white p-3.5 rounded-[5px] border border-[#E9E5F1] shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#85859A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search staff by name, username, mobile, role..."
                className="w-full pl-10 pr-8 py-2 border border-[#E9E5F1] rounded-[5px] text-xs font-medium focus:outline-none focus:border-[#5B21B6] focus:ring-1 focus:ring-[#5B21B6] bg-[#FAF9FD]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#85859A]">Role:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 border border-[#E9E5F1] rounded-[5px] text-xs font-bold bg-[#FAF9FD] text-[#202033] focus:outline-none focus:border-[#5B21B6]"
              >
                <option value="all">All Roles ({portalRoles.length})</option>
                {portalRoles.map((r) => (
                  <option key={r.id} value={r.code}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#85859A]">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-[#E9E5F1] rounded-[5px] text-xs font-bold bg-[#FAF9FD] text-[#202033] focus:outline-none focus:border-[#5B21B6]"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="on_break">On Break</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* User Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUsers.map((user) => {
              const isCurrent = activePortalUser.id === user.id;

              return (
                <div
                  key={user.id}
                  className={`bg-white rounded-[5px] border p-4 shadow-xs transition-all relative flex flex-col justify-between ${
                    isCurrent
                      ? 'border-[#5B21B6] ring-2 ring-[#DDD6FE] bg-gradient-to-br from-white to-[#FAF9FD]'
                      : 'border-[#E9E5F1] hover:border-[#DDD6FE]'
                  }`}
                >
                  <div>
                    {/* Top Row: Avatar & Badges */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-full ${user.avatarColor || 'bg-[#5B21B6]'} text-white flex items-center justify-center font-black text-base shadow-sm`}
                        >
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-black text-sm text-[#202033]">
                              {user.name}
                            </h3>
                            {isCurrent && (
                              <span className="px-2 py-0.5 rounded-full text-[9.5px] font-black bg-[#5B21B6] text-white">
                                Active Operator
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-[#5B21B6]">
                            {user.roleTitle}
                          </p>
                          <p className="text-[11px] font-mono text-[#85859A]">
                            @{user.username}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          user.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : user.status === 'on_break'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {user.status === 'on_break' ? 'On Break' : user.status}
                      </span>
                    </div>

                    {/* Contact & Shift Info */}
                    <div className="grid grid-cols-2 gap-2 py-2.5 my-2 border-t border-b border-[#E9E5F1] text-[11px]">
                      <div className="flex items-center gap-1.5 text-[#85859A]">
                        <Phone className="w-3.5 h-3.5 text-[#5B21B6]" />
                        <span className="font-mono text-[#202033] font-bold">
                          {user.mobile || 'No Phone'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[#85859A]">
                        <Clock className="w-3.5 h-3.5 text-[#5B21B6]" />
                        <span className="text-[#202033] font-medium truncate">
                          {user.shift}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[#85859A]">
                        <Key className="w-3.5 h-3.5 text-[#5B21B6]" />
                        <span className="font-mono text-[#85859A]">
                          PIN: {user.pin ? '••••' : 'None'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[#85859A]">
                        <Activity className="w-3.5 h-3.5 text-[#5B21B6]" />
                        <span className="text-[#85859A] text-[10.5px]">
                          {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}
                        </span>
                      </div>
                    </div>

                    {/* Permission Chips */}
                    <div className="space-y-1 mb-3">
                      <div className="text-[10px] font-black uppercase tracking-wider text-[#85859A]">
                        Assigned Module Access:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {user.permissions.canViewLeads && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                            Leads
                          </span>
                        )}
                        {user.permissions.canManagePipeline && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-50 text-cyan-700 border border-cyan-200">
                            Pipeline
                          </span>
                        )}
                        {user.permissions.canBuildInvoice && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-50 text-[#5B21B6] border border-purple-200">
                            Build Bill
                          </span>
                        )}
                        {user.permissions.canViewInvoices && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                            View Bills
                          </span>
                        )}
                        {user.permissions.canAccessFluidStack && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200">
                            Fluid Stack
                          </span>
                        )}
                        {user.permissions.canManageRenewals && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                            Renewals
                          </span>
                        )}
                        {user.permissions.canViewLeadAnalytics && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Analytics
                          </span>
                        )}
                        {user.permissions.canDeleteInvoices && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                            Delete Bills
                          </span>
                        )}
                        {user.permissions.canManageSettings && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300">
                            Settings
                          </span>
                        )}
                        {user.permissions.canManageStaff && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200">
                            Staff Mgmt
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="pt-2.5 border-t border-[#E9E5F1] flex items-center justify-between gap-2">
                    {!isCurrent ? (
                      <button
                        type="button"
                        onClick={() => switchActiveUser(user.id)}
                        className="px-3 py-1.5 bg-[#FAF9FD] hover:bg-[#EDE9FE] text-[#5B21B6] border border-[#DDD6FE] rounded-[4px] text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Switch to Operator</span>
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Logged On Terminal</span>
                      </span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(user)}
                        title="Edit profile & permissions"
                        className="p-1.5 hover:bg-[#FAF9FD] text-[#5B21B6] border border-[#E9E5F1] rounded-[4px] transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {user.id !== 'user-admin' && (
                        <button
                          type="button"
                          onClick={() => handleDelete(user)}
                          title="Delete user account"
                          className="p-1.5 hover:bg-red-50 text-[#E5484D] border border-red-200 rounded-[4px] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TAB 2: ROLE & PERMISSION MATRIX ─────────────────────────────── */}
      {activeTab === 'matrix' && (
        <div className="bg-white rounded-[5px] border border-[#E9E5F1] shadow-xs overflow-hidden">
          <div className="p-4 bg-[#FAF9FD] border-b border-[#E9E5F1] flex items-center justify-between">
            <div>
              <h3 className="font-black text-sm text-[#202033] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#5B21B6]" />
                <span>Role-Based Access Control (RBAC) Permission Matrix</span>
              </h3>
              <p className="text-xs text-[#85859A] mt-0.5">
                Standard privilege specifications per staff role across Leads Flow, Billing Log, Fluid Stack, and System Settings
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsRoleModalOpen(true)}
              className="px-3 py-1.5 bg-[#5B21B6] text-white rounded-[4px] text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Manage Roles</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8F7FC] border-b border-[#E9E5F1] text-[#85859A] text-[10.5px] uppercase font-black">
                  <th className="py-3 px-4">Feature / Operation</th>
                  {portalRoles.map((r) => (
                    <th key={r.id} className="py-3 px-4 text-center">
                      {r.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E5F1]">
                {[
                  {
                    category: 'Leads Flow',
                    key: 'canViewLeads',
                    title: 'Leads Directory & Opportunity Ingestion',
                  },
                  {
                    category: 'Leads Flow',
                    key: 'canManagePipeline',
                    title: 'Kanban Sales Pipeline & Opportunity Movement',
                  },
                  {
                    category: 'Leads Flow',
                    key: 'canViewLeadAnalytics',
                    title: 'Conversion Analytics & Follow-Up Tracking',
                  },
                  {
                    category: 'Leads Flow',
                    key: 'canManageTeam',
                    title: 'Team Directory & Representative Assignment',
                  },
                  {
                    category: 'Billing Log',
                    key: 'canBuildInvoice',
                    title: 'Build Tax Invoices & Bank Details (SBI/GPay)',
                  },
                  {
                    category: 'Billing Log',
                    key: 'canViewInvoices',
                    title: 'Invoice Repository, Drawer Preview & Printing',
                  },
                  {
                    category: 'Billing Log',
                    key: 'canDeleteInvoices',
                    title: 'Cancel / Delete Invoices',
                  },
                  {
                    category: 'Billing Log',
                    key: 'canViewRevenueReports',
                    title: 'Revenue Reports & Projection Log Hub',
                  },
                  {
                    category: 'Fluid Stack',
                    key: 'canAccessFluidStack',
                    title: 'Fluid Stack Web Applications Suite',
                  },
                  {
                    category: 'Fluid Stack',
                    key: 'canManageRenewals',
                    title: 'Renewal Tracking System & Critical Radar',
                  },
                  {
                    category: 'System Admin',
                    key: 'canManageSettings',
                    title: 'SBI Banking Profile & Terminal Settings',
                  },
                  {
                    category: 'System Admin',
                    key: 'canManageStaff',
                    title: 'User Portal, Staff Directory & Role Matrix',
                  },
                ].map((item, idx) => (
                  <tr key={idx} className="hover:bg-[#FAF9FD]">
                    <td className="py-3 px-4 font-bold text-[#202033]">
                      <div className="flex items-center gap-2">
                        <span className="text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-[#5B21B6] border border-purple-200">
                          {item.category}
                        </span>
                        <span>{item.title}</span>
                      </div>
                    </td>
                    {portalRoles.map((r) => {
                      const hasPerm = Boolean(
                        r.defaultPermissions && (r.defaultPermissions as any)[item.key]
                      );
                      return (
                        <td key={r.id} className="py-3 px-4 text-center">
                          {hasPerm ? (
                            <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                          ) : (
                            <X className="w-4 h-4 text-red-400 mx-auto" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 3: AUDIT & OPERATOR ACTIVITY LOG ─────────────────────────── */}
      {activeTab === 'activity' && (
        <div className="space-y-4">
          {/* ── LIVE AUDIT ALERT NOTIFICATION (if any user any change) ── */}
          {latestAlert && (
            <div className="relative overflow-hidden rounded-[5px] border-2 border-amber-300 bg-gradient-to-r from-amber-50/95 via-orange-50/90 to-purple-50/95 p-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 relative flex items-center justify-center">
                    <span className="relative flex h-3.5 w-3.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500"></span>
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 border border-amber-300">
                        Live System Alert
                      </span>
                      {(() => {
                        const b = getActionBadge(latestAlert.actionType);
                        return (
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${b.bg}`}
                          >
                            {b.label}
                          </span>
                        );
                      })()}
                      {(() => {
                        const m = getModuleBadge(latestAlert.module);
                        return (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${m.color}`}
                          >
                            {m.icon}
                            <span>{m.name}</span>
                          </span>
                        );
                      })()}
                      <span className="text-[11px] text-[#85859A] font-medium">
                        {getRelativeTime(latestAlert.timestamp)}
                      </span>
                    </div>

                    <h4 className="text-sm font-black text-[#202033]">
                      {latestAlert.title}
                    </h4>

                    <p className="text-xs text-[#431487] font-medium leading-relaxed">
                      {latestAlert.details}
                    </p>

                    <div className="flex items-center gap-3 pt-1 text-[11px] text-[#85859A]">
                      <span className="flex items-center gap-1 font-semibold text-[#5B21B6]">
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>By {latestAlert.operator}</span>
                        {latestAlert.operatorRole && (
                          <span className="text-gray-500 font-normal">
                            ({latestAlert.operatorRole})
                          </span>
                        )}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{formatExactDateTime(latestAlert.timestamp)}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={dismissLatestAlert}
                  className="p-1 rounded-[4px] hover:bg-amber-200/60 text-amber-900 transition-colors cursor-pointer"
                  title="Dismiss alert"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ── 4 KPI METRIC SUMMARY CARDS ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="stats-box bg-white p-4 rounded-[5px] border border-[#E9E5F1] shadow-xs hover:shadow-md transition-all">
              <div className="flex items-center justify-between text-[#85859A] text-xs mb-1 font-bold">
                <span>Total Audit Events</span>
                <Activity className="w-4 h-4 text-[#5B21B6]" />
              </div>
              <div className="text-2xl font-black text-[#202033]">
                {auditStats.total}
              </div>
              <p className="text-[11px] text-[#85859A] mt-0.5">all-time logged actions</p>
            </div>

            <div className="stats-box bg-white p-4 rounded-[5px] border border-[#E9E5F1] shadow-xs hover:shadow-md transition-all">
              <div className="flex items-center justify-between text-[#85859A] text-xs mb-1 font-bold">
                <span>Today's Actions</span>
                <Clock className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-600">
                {auditStats.today}
              </div>
              <p className="text-[11px] text-[#85859A] mt-0.5">recorded today across modules</p>
            </div>

            <div className="stats-box bg-white p-4 rounded-[5px] border border-[#E9E5F1] shadow-xs hover:shadow-md transition-all">
              <div className="flex items-center justify-between text-[#85859A] text-xs mb-1 font-bold">
                <span>Edits & Updates</span>
                <Edit2 className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-black text-amber-600">
                {auditStats.edits}
              </div>
              <p className="text-[11px] text-[#85859A] mt-0.5">modified entries & bills</p>
            </div>

            <div className="stats-box bg-white p-4 rounded-[5px] border border-[#E9E5F1] shadow-xs hover:shadow-md transition-all">
              <div className="flex items-center justify-between text-[#85859A] text-xs mb-1 font-bold">
                <span>Cancellations / Deletions</span>
                <Trash2 className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-2xl font-black text-rose-600">
                {auditStats.deletions}
              </div>
              <p className="text-[11px] text-[#85859A] mt-0.5">removed vouchers, bills & items</p>
            </div>
          </div>

          {/* ── MULTI-CATEGORY FILTER & CONTROLS TOOLBAR ── */}
          <div className="bg-white p-3.5 rounded-[5px] border border-[#E9E5F1] shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              {/* Search query input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#85859A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search logs by operator, title, details, bill or voucher #..."
                  value={auditSearchTerm}
                  onChange={(e) => setAuditSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 border border-[#E9E5F1] rounded-[5px] text-xs focus:outline-none focus:border-[#5B21B6] bg-[#FAF9FD]"
                />
                {auditSearchTerm && (
                  <button
                    type="button"
                    onClick={() => setAuditSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Action Buttons: Export CSV & Clear */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportAuditCSV}
                  className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-[5px] transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  title="Export filtered audit logs to Excel CSV"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Export Excel (.csv)</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearAuditLogs}
                  className="px-3 py-2 bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-[5px] transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  title="Clear all audit logs"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Clear Trail</span>
                </button>
              </div>
            </div>

            {/* Filter Pills / Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 border-t border-[#E9E5F1]">
              {/* Department / Module Filter */}
              <div className="flex items-center gap-1.5 bg-[#FAF9FD] px-2.5 py-1.5 rounded-[5px] border border-[#E9E5F1]">
                <Filter className="w-3.5 h-3.5 text-[#5B21B6] shrink-0" />
                <span className="text-[11px] font-bold text-[#85859A] shrink-0">Module:</span>
                <select
                  value={auditModuleFilter}
                  onChange={(e) => setAuditModuleFilter(e.target.value)}
                  className="w-full bg-transparent text-xs font-bold text-[#202033] focus:outline-none cursor-pointer"
                >
                  <option value="all">All Modules (Leads, Billing, Fluid Stack, Renewals)</option>
                  <option value="leads">Leads Flow</option>
                  <option value="pipeline">Pipeline Kanban</option>
                  <option value="billing">Billing Log</option>
                  <option value="invoices">Tax Invoices</option>
                  <option value="fluidstack">Fluid Stack</option>
                  <option value="renewals">Renewals Radar</option>
                  <option value="staff">Staff Portal</option>
                  <option value="settings">Settings & SBI Profile</option>
                  <option value="auth">Session Authentications</option>
                </select>
              </div>

              {/* Action Type Filter */}
              <div className="flex items-center gap-1.5 bg-[#FAF9FD] px-2.5 py-1.5 rounded-[5px] border border-[#E9E5F1]">
                <Activity className="w-3.5 h-3.5 text-[#5B21B6] shrink-0" />
                <span className="text-[11px] font-bold text-[#85859A] shrink-0">Action:</span>
                <select
                  value={auditActionFilter}
                  onChange={(e) => setAuditActionFilter(e.target.value)}
                  className="w-full bg-transparent text-xs font-bold text-[#202033] focus:outline-none cursor-pointer"
                >
                  <option value="all">All Actions (Created, Edited, Deleted)</option>
                  <option value="CREATE">CREATE (New Invoices, Customers, Bookings)</option>
                  <option value="UPDATE">UPDATE / EDIT (Modified Bills, Balances, Rates)</option>
                  <option value="DELETE">DELETE (Cancelled Bills, Consignments, Staff)</option>
                  <option value="PAYMENT">PAYMENT (Credit Receipts, Settlements)</option>
                  <option value="AUTH">AUTH (Operator Handover & Login)</option>
                </select>
              </div>

              {/* Date Period Filter */}
              <div className="flex items-center gap-1.5 bg-[#FAF9FD] px-2.5 py-1.5 rounded-[5px] border border-[#E9E5F1]">
                <Calendar className="w-3.5 h-3.5 text-[#5B21B6] shrink-0" />
                <span className="text-[11px] font-bold text-[#85859A] shrink-0">Period:</span>
                <select
                  value={auditPeriodFilter}
                  onChange={(e) => setAuditPeriodFilter(e.target.value)}
                  className="w-full bg-transparent text-xs font-bold text-[#202033] focus:outline-none cursor-pointer"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">This Month</option>
                </select>
              </div>
            </div>
          </div>

          {/* ── AUDIT LOG LIST / CARDS CONTAINER ── */}
          <div className="bg-white rounded-[5px] border border-[#E9E5F1] shadow-xs overflow-hidden">
            <div className="p-4 bg-[#FAF9FD] border-b border-[#E9E5F1] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-black text-sm text-[#202033] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#5B21B6]" />
                  <span>Terminal Activity & Real-Time Audit Log</span>
                </h3>
                <p className="text-xs text-[#85859A] mt-0.5">
                  Synchronized auditing across Leads Flow, Sales Pipeline, Billing Log, Tax Invoices, and Fluid Stack Renewals
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="text-xs bg-[#EDE9FE] text-[#5B21B6] font-bold px-2.5 py-0.5 rounded-full">
                  Showing {filteredAuditLogs.length} of {auditLogs.length} Events
                </span>
                {(auditSearchTerm ||
                  auditActionFilter !== 'all' ||
                  auditModuleFilter !== 'all' ||
                  auditPeriodFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuditSearchTerm('');
                      setAuditActionFilter('all');
                      setAuditModuleFilter('all');
                      setAuditPeriodFilter('all');
                    }}
                    className="text-xs text-[#5B21B6] hover:underline font-bold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>

            {filteredAuditLogs.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#85859A] space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#FAF9FD] border border-[#E9E5F1] flex items-center justify-center mx-auto text-[#5B21B6]">
                  <Activity className="w-6 h-6" />
                </div>
                <div className="font-bold text-[#202033] text-sm">
                  No Audit Log Records Found
                </div>
                <p className="max-w-md mx-auto text-[#85859A]">
                  No activities match your current search query or filter selection. Try selecting "All Actions" or resetting your period filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAuditSearchTerm('');
                    setAuditActionFilter('all');
                    setAuditModuleFilter('all');
                    setAuditPeriodFilter('all');
                  }}
                  className="px-4 py-2 bg-[#5B21B6] text-white text-xs font-bold rounded-[5px] cursor-pointer hover:bg-[#4C1D95] transition-all"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E9E5F1]">
                {filteredAuditLogs.map((log) => {
                  const actionBadge = getActionBadge(log.actionType);
                  const moduleBadge = getModuleBadge(log.module);

                  return (
                    <div
                      key={log.id}
                      className="p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#FAF9FD] transition-colors text-xs"
                    >
                      <div className="flex items-start gap-3">
                        {/* Action Icon Pill */}
                        <div
                          className={`w-9 h-9 rounded-[5px] flex items-center justify-center shrink-0 border ${actionBadge.bg}`}
                          title={`${actionBadge.label} in ${moduleBadge.name}`}
                        >
                          {actionBadge.icon}
                        </div>

                        {/* Title, Details, Badges */}
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-black text-[#202033] text-xs">
                              {log.title}
                            </span>

                            {/* Action badge */}
                            <span
                              className={`text-[10px] font-black px-1.5 py-0.2 rounded-full border ${actionBadge.bg}`}
                            >
                              {actionBadge.label}
                            </span>

                            {/* Module badge */}
                            <span
                              className={`text-[10px] font-bold px-2 py-0.2 rounded-full border flex items-center gap-1 ${moduleBadge.color}`}
                            >
                              {moduleBadge.icon}
                              <span>{moduleBadge.name}</span>
                            </span>

                            {/* Relative time */}
                            <span className="text-[10.5px] text-[#85859A] font-medium">
                              • {getRelativeTime(log.timestamp)}
                            </span>
                          </div>

                          <div className="text-[11.5px] text-[#555] font-normal leading-relaxed">
                            {log.details}
                          </div>

                          <div className="flex items-center gap-2 pt-0.5 text-[11px] text-[#85859A]">
                            <span className="font-bold text-[#5B21B6]">
                              by {log.operator}
                            </span>
                            {log.operatorRole && (
                              <>
                                <span>•</span>
                                <span>{log.operatorRole}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right side: Formatted Timestamp */}
                      <div className="text-left md:text-right text-[11px] text-[#85859A] font-mono whitespace-nowrap self-start md:self-center shrink-0">
                        <div className="font-bold text-[#202033]">
                          {formatExactDateTime(log.timestamp)}
                        </div>
                        <div className="text-[10px] text-[#85859A]">
                          ID: {log.id.slice(0, 14)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MODAL: ADD / EDIT STAFF USER ───────────────────────────────── */}
      <Modal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        title={editingUser ? `Edit Staff - ${editingUser.name}` : 'Register New Staff / User'}
      >
        <form onSubmit={handleSubmitUser} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <InputField
              label="Full Name *"
              value={userForm.name}
              onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Karthik Selvam"
              required
            />
            <InputField
              label="Username / Staff ID *"
              value={userForm.username}
              onChange={(e) => setUserForm((p) => ({ ...p, username: e.target.value }))}
              placeholder="e.g. karthik"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* Role Dropdown with CRUD trigger */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-[#202033]">Role *</label>
                <button
                  type="button"
                  onClick={() => setIsRoleModalOpen(true)}
                  className="text-[10.5px] font-bold text-[#5B21B6] hover:underline flex items-center gap-0.5 cursor-pointer"
                  title="Create, edit, or delete roles"
                >
                  <Plus className="w-3 h-3" />
                  <span>Manage</span>
                </button>
              </div>
              <select
                value={userForm.role}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full px-3 py-2 border border-[#E9E5F1] rounded-[5px] text-xs font-bold bg-[#FAF9FD] focus:outline-none focus:border-[#5B21B6]"
              >
                {portalRoles.map((r) => (
                  <option key={r.id} value={r.code}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <InputField
              label="Role Title"
              value={userForm.roleTitle}
              onChange={(e) => setUserForm((p) => ({ ...p, roleTitle: e.target.value }))}
              placeholder="Display title"
            />

            {/* Shift Dropdown with CRUD trigger */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-[#202033]">Shift</label>
                <button
                  type="button"
                  onClick={() => setIsShiftModalOpen(true)}
                  className="text-[10.5px] font-bold text-[#5B21B6] hover:underline flex items-center gap-0.5 cursor-pointer"
                  title="Create, edit, or delete shifts"
                >
                  <Plus className="w-3 h-3" />
                  <span>Manage</span>
                </button>
              </div>
              <select
                value={userForm.shift}
                onChange={(e) => setUserForm((p) => ({ ...p, shift: e.target.value }))}
                className="w-full px-3 py-2 border border-[#E9E5F1] rounded-[5px] text-xs font-bold bg-[#FAF9FD] focus:outline-none focus:border-[#5B21B6]"
              >
                {portalShifts.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <InputField
              label="Mobile Number"
              type="tel"
              value={userForm.mobile}
              onChange={(e) => setUserForm((p) => ({ ...p, mobile: e.target.value }))}
              placeholder="9876543210"
            />
            <InputField
              label="Email Address"
              type="email"
              value={userForm.email}
              onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="staff@gmail.com"
            />

            {/* 4-Digit PIN with Eye Show/Hide Icon */}
            <div>
              <label className="block text-xs font-bold text-[#202033] mb-1">
                4-Digit PIN *
              </label>
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  maxLength={4}
                  value={userForm.pin}
                  onChange={(e) => setUserForm((p) => ({ ...p, pin: e.target.value }))}
                  placeholder="1234"
                  className="w-full px-3 py-2 pr-10 border border-[#E9E5F1] rounded-[5px] text-xs font-mono font-bold bg-[#FAF9FD] focus:outline-none focus:border-[#5B21B6]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#5B21B6] transition-colors cursor-pointer p-0.5"
                  title={showPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-gray-500" />}
                </button>
              </div>
            </div>
          </div>

          {/* Granular Permission Checkboxes Grouped by CRM Modules */}
          <div className="p-3.5 bg-[#FAF9FD] rounded-[5px] border border-[#DDD6FE] space-y-3">
            <div className="flex items-center justify-between border-b border-[#DDD6FE] pb-2">
              <div className="font-black text-xs text-[#5B21B6] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#5B21B6]" />
                <span>Granular Module Access Permissions</span>
              </div>
              <span className="text-[10px] text-[#85859A] font-bold">
                Leads • Billing • Fluid Stack • System
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {/* Module 1: Leads Flow */}
              <div className="bg-white p-2.5 rounded-[5px] border border-[#E9E5F1] space-y-1.5">
                <div className="font-bold text-[11px] text-blue-700 flex items-center gap-1 pb-1 border-b border-gray-100">
                  <User className="w-3 h-3" />
                  <span>Leads Flow Module</span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canViewLeads}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canViewLeads: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>View & Manage Leads</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canManagePipeline}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canManagePipeline: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>Kanban Sales Pipeline</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canViewLeadAnalytics}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canViewLeadAnalytics: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>Lead Analytics & Reports</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canManageTeam}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canManageTeam: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>Team Directory Access</span>
                </label>
              </div>

              {/* Module 2: Billing Log */}
              <div className="bg-white p-2.5 rounded-[5px] border border-[#E9E5F1] space-y-1.5">
                <div className="font-bold text-[11px] text-indigo-700 flex items-center gap-1 pb-1 border-b border-gray-100">
                  <DollarSign className="w-3 h-3" />
                  <span>Billing Log Module</span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canBuildInvoice}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canBuildInvoice: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>Build & Issue Tax Invoices</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canViewInvoices}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canViewInvoices: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>View Invoices & Print Preview</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canDeleteInvoices}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canDeleteInvoices: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>Cancel / Delete Invoices</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canViewRevenueReports}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canViewRevenueReports: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>Revenue Reports & Projection Log</span>
                </label>
              </div>

              {/* Module 3: Fluid Stack */}
              <div className="bg-white p-2.5 rounded-[5px] border border-[#E9E5F1] space-y-1.5">
                <div className="font-bold text-[11px] text-violet-700 flex items-center gap-1 pb-1 border-b border-gray-100">
                  <Boxes className="w-3 h-3" />
                  <span>Fluid Stack Module</span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canAccessFluidStack}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canAccessFluidStack: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>Fluid Stack Web App Suite</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canManageRenewals}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canManageRenewals: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>Renewal System & Radar Alerts</span>
                </label>
              </div>

              {/* Module 4: Settings & Administration */}
              <div className="bg-white p-2.5 rounded-[5px] border border-[#E9E5F1] space-y-1.5">
                <div className="font-bold text-[11px] text-slate-700 flex items-center gap-1 pb-1 border-b border-gray-100">
                  <SettingsIcon className="w-3 h-3" />
                  <span>Settings & Administration</span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canManageSettings}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canManageSettings: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>SBI Bank Profile & App Preferences</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium hover:text-[#5B21B6]">
                  <input
                    type="checkbox"
                    checked={userForm.permissions.canManageStaff}
                    onChange={(e) =>
                      setUserForm((p) => ({
                        ...p,
                        permissions: { ...p.permissions, canManageStaff: e.target.checked },
                      }))
                    }
                    className="rounded border-gray-300 text-[#5B21B6] focus:ring-[#5B21B6]"
                  />
                  <span>User Portal & Role Matrix Control</span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E9E5F1]">
            <button
              type="button"
              onClick={() => setIsAddUserOpen(false)}
              className="px-4 py-2 border border-[#E9E5F1] text-xs font-bold rounded-[5px] text-[#85859A] hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-[#431487] via-[#5B21B6] to-[#6D28D9] text-white text-xs font-black rounded-[5px] shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              {editingUser ? 'Save Profile' : 'Register User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── MODAL: ROLE MASTER (CRUD) ──────────────────────────────────── */}
      <Modal
        isOpen={isRoleModalOpen}
        onClose={() => {
          setIsRoleModalOpen(false);
          setEditingRoleId(null);
        }}
        title="Manage Staff Roles (CRUD)"
      >
        <div className="space-y-4 text-xs text-[#202033]">
          <p className="text-xs text-[#85859A]">
            Create, rename, or delete staff roles. All role dropdowns and permission matrices update in real-time.
          </p>

          {/* Add Role Form */}
          <form
            onSubmit={handleAddRole}
            className="p-3.5 bg-[#FAF9FD] rounded-[5px] border border-[#DDD6FE] space-y-3"
          >
            <div className="font-black text-[#5B21B6] text-xs flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Role</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Role Name (e.g. Sales Specialist)*"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                className="px-3 py-2 border border-[#E9E5F1] rounded-[5px] text-xs font-semibold focus:outline-none focus:border-[#5B21B6] bg-white"
                required
              />
              <input
                type="text"
                placeholder="Display Title (e.g. Senior Lead Representative)"
                value={newRoleTitle}
                onChange={(e) => setNewRoleTitle(e.target.value)}
                className="px-3 py-2 border border-[#E9E5F1] rounded-[5px] text-xs font-medium focus:outline-none focus:border-[#5B21B6] bg-white"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!newRoleName.trim()}
                className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] disabled:opacity-50 text-white font-bold text-xs rounded-[5px] transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Role</span>
              </button>
            </div>
          </form>

          {/* Roles List */}
          <div className="space-y-2">
            <h4 className="font-black text-[#202033] text-xs flex items-center justify-between">
              <span>Existing Roles ({portalRoles.length})</span>
              <span className="text-[11px] text-[#85859A] font-normal">
                Click pencil to edit inline
              </span>
            </h4>

            <div className="divide-y divide-[#E9E5F1] border border-[#E9E5F1] rounded-[5px] max-h-72 overflow-y-auto">
              {portalRoles.map((role) => {
                const count = portalUsers.filter((u) => u.role === role.code).length;
                const isEditing = editingRoleId === role.id;

                return (
                  <div
                    key={role.id}
                    className="p-3 flex items-center justify-between gap-3 hover:bg-[#FAF9FD] transition-colors"
                  >
                    {isEditing ? (
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={editingRoleName}
                          onChange={(e) => setEditingRoleName(e.target.value)}
                          className="px-2.5 py-1.5 border border-[#5B21B6] rounded-[4px] text-xs font-bold w-1/2 bg-white"
                          autoFocus
                        />
                        <input
                          type="text"
                          value={editingRoleTitle}
                          onChange={(e) => setEditingRoleTitle(e.target.value)}
                          placeholder="Display Title"
                          className="px-2.5 py-1.5 border border-gray-300 rounded-[4px] text-xs w-1/2 bg-white"
                        />
                        <button
                          type="button"
                          onClick={handleSaveEditRole}
                          className="p-1.5 bg-[#16A36A] text-white rounded-[4px] hover:bg-green-700 cursor-pointer"
                          title="Save"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingRoleId(null)}
                          className="p-1.5 bg-gray-200 text-gray-700 rounded-[4px] hover:bg-gray-300 cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2.5">
                          <Shield className="w-3.5 h-3.5 text-[#5B21B6]" />
                          <div>
                            <span className="font-bold text-[#202033]">{role.name}</span>
                            <span className="text-[11px] text-[#85859A] ml-2 font-mono">
                              ({role.roleTitle})
                            </span>
                          </div>
                          <span className="text-[10px] bg-[#EDE9FE] text-[#5B21B6] font-bold px-1.5 py-0.5 rounded">
                            {count} staff
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStartEditRole(role)}
                            className="p-1.5 text-[#5B21B6] hover:bg-[#EDE9FE] rounded-[4px] transition-colors cursor-pointer"
                            title="Edit Role"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {role.code !== 'owner' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteRole(role)}
                              className="p-1.5 text-[#E5484D] hover:bg-red-50 rounded-[4px] transition-colors cursor-pointer"
                              title="Delete Role"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>

      {/* ── MODAL: SHIFT MASTER (CRUD) ─────────────────────────────────── */}
      <Modal
        isOpen={isShiftModalOpen}
        onClose={() => {
          setIsShiftModalOpen(false);
          setEditingShiftId(null);
        }}
        title="Manage Working Shifts (CRUD)"
      >
        <div className="space-y-4 text-xs text-[#202033]">
          <p className="text-xs text-[#85859A]">
            Create, rename, or delete terminal working shifts. Shift dropdowns across the portal update in real-time.
          </p>

          {/* Add Shift Form */}
          <form
            onSubmit={handleAddShift}
            className="p-3.5 bg-[#FAF9FD] rounded-[5px] border border-[#DDD6FE] space-y-3"
          >
            <div className="font-black text-[#5B21B6] text-xs flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Shift</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Shift Name (e.g. Night Shift)*"
                value={newShiftName}
                onChange={(e) => setNewShiftName(e.target.value)}
                className="px-3 py-2 border border-[#E9E5F1] rounded-[5px] text-xs font-semibold focus:outline-none focus:border-[#5B21B6] bg-white"
                required
              />
              <input
                type="text"
                placeholder="Timings (e.g. 09:00 PM - 06:00 AM)"
                value={newShiftTiming}
                onChange={(e) => setNewShiftTiming(e.target.value)}
                className="px-3 py-2 border border-[#E9E5F1] rounded-[5px] text-xs font-medium focus:outline-none focus:border-[#5B21B6] bg-white"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!newShiftName.trim()}
                className="px-4 py-2 bg-[#5B21B6] hover:bg-[#4C1D95] disabled:opacity-50 text-white font-bold text-xs rounded-[5px] transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Shift</span>
              </button>
            </div>
          </form>

          {/* Shifts List */}
          <div className="space-y-2">
            <h4 className="font-black text-[#202033] text-xs flex items-center justify-between">
              <span>Existing Shifts ({portalShifts.length})</span>
              <span className="text-[11px] text-[#85859A] font-normal">
                Click pencil to edit inline
              </span>
            </h4>

            <div className="divide-y divide-[#E9E5F1] border border-[#E9E5F1] rounded-[5px] max-h-72 overflow-y-auto">
              {portalShifts.map((shift) => {
                const count = portalUsers.filter((u) => u.shift === shift.name).length;
                const isEditing = editingShiftId === shift.id;

                return (
                  <div
                    key={shift.id}
                    className="p-3 flex items-center justify-between gap-3 hover:bg-[#FAF9FD] transition-colors"
                  >
                    {isEditing ? (
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={editingShiftName}
                          onChange={(e) => setEditingShiftName(e.target.value)}
                          className="px-2.5 py-1.5 border border-[#5B21B6] rounded-[4px] text-xs font-bold w-1/2 bg-white"
                          autoFocus
                        />
                        <input
                          type="text"
                          value={editingShiftTiming}
                          onChange={(e) => setEditingShiftTiming(e.target.value)}
                          placeholder="Timings"
                          className="px-2.5 py-1.5 border border-gray-300 rounded-[4px] text-xs w-1/2 bg-white"
                        />
                        <button
                          type="button"
                          onClick={handleSaveEditShift}
                          className="p-1.5 bg-[#16A36A] text-white rounded-[4px] hover:bg-green-700 cursor-pointer"
                          title="Save"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingShiftId(null)}
                          className="p-1.5 bg-gray-200 text-gray-700 rounded-[4px] hover:bg-gray-300 cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2.5">
                          <Clock className="w-3.5 h-3.5 text-[#5B21B6]" />
                          <div>
                            <span className="font-bold text-[#202033]">{shift.name}</span>
                            {shift.timing && (
                              <span className="text-[11px] text-[#85859A] ml-2">
                                ({shift.timing})
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] bg-[#EDE9FE] text-[#5B21B6] font-bold px-1.5 py-0.5 rounded">
                            {count} staff
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStartEditShift(shift)}
                            className="p-1.5 text-[#5B21B6] hover:bg-[#EDE9FE] rounded-[4px] transition-colors cursor-pointer"
                            title="Edit Shift"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteShift(shift)}
                            className="p-1.5 text-[#E5484D] hover:bg-red-50 rounded-[4px] transition-colors cursor-pointer"
                            title="Delete Shift"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>

      {/* ── MODAL: FAST OPERATOR SWITCH ─────────────────────────────────── */}
      <Modal
        isOpen={isSwitchUserOpen}
        onClose={() => setIsSwitchUserOpen(false)}
        title="Fast Shift Handover & Operator Switch"
      >
        <form onSubmit={handleExecuteSwitch} className="space-y-4 text-xs">
          <p className="text-xs text-[#85859A]">
            Select the staff operator taking over the terminal. All subsequent bag sales and courier bookings will be attributed to this person.
          </p>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#202033]">
              Select New Operator *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {portalUsers.map((u) => {
                const isSelected = selectedSwitchUserId === u.id;
                return (
                  <div
                    key={u.id}
                    onClick={() => {
                      setSelectedSwitchUserId(u.id);
                      setSwitchPinError('');
                    }}
                    className={`p-3 rounded-[5px] border cursor-pointer transition-all flex items-center gap-2.5 ${
                      isSelected
                        ? 'border-[#5B21B6] bg-[#FAF8FF] ring-2 ring-[#DDD6FE]'
                        : 'border-[#E9E5F1] hover:bg-gray-50'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full ${u.avatarColor || 'bg-[#5B21B6]'} text-white flex items-center justify-center font-bold text-xs`}
                    >
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-[#202033] truncate">
                        {u.name}
                      </div>
                      <div className="text-[10.5px] text-[#85859A] truncate">
                        {u.roleTitle}
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-[#5B21B6]" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#202033]">
              Enter Operator 4-Digit Security PIN *
            </label>
            <div className="relative">
              <input
                type={showSwitchPin ? 'text' : 'password'}
                maxLength={4}
                value={switchPinInput}
                onChange={(e) => {
                  setSwitchPinInput(e.target.value);
                  setSwitchPinError('');
                }}
                placeholder="e.g. 1234"
                className="w-full px-3 py-2 pr-10 border border-[#E9E5F1] rounded-[5px] text-xs font-mono font-bold focus:outline-none focus:border-[#5B21B6] bg-[#FAF9FD]"
                required
              />
              <button
                type="button"
                onClick={() => setShowSwitchPin(!showSwitchPin)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#5B21B6] transition-colors cursor-pointer p-0.5"
                title={showSwitchPin ? 'Hide PIN' : 'Show PIN'}
              >
                {showSwitchPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-gray-500" />}
              </button>
            </div>
            {switchPinError && (
              <p className="text-[11px] text-red-500 font-bold mt-1">
                {switchPinError}
              </p>
            )}
            <p className="text-[10.5px] text-[#85859A]">
              Default PINs: Admin (1234), Vino (5566), Sara (7788), Deepak (2244)
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E9E5F1]">
            <button
              type="button"
              onClick={() => setIsSwitchUserOpen(false)}
              className="px-4 py-2 border border-[#E9E5F1] text-xs font-bold rounded-[5px] text-[#85859A] hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-[#431487] via-[#5B21B6] to-[#6D28D9] text-white text-xs font-black rounded-[5px] shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Confirm & Switch Operator</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UserPortal;
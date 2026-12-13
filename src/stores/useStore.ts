import { useState, useEffect, useCallback } from 'react';
import type {
  PortalUser,
  RoleItem,
  ShiftItem,
  AuditLogEntry,
  UserPermissions,
} from '../types/portal';

const STORAGE_KEYS = {
  USERS: 'leadflow_portal_users_v5',
  ROLES: 'leadflow_portal_roles_v5',
  SHIFTS: 'leadflow_portal_shifts_v5',
  ACTIVE_USER: 'leadflow_active_portal_user_v5',
  AUDIT_LOGS: 'leadflow_audit_logs_v5',
  LATEST_ALERT: 'leadflow_latest_alert_v5',
};

// Clean up any legacy POS-era storage items
try {
  const legacyKeys = [
    'leadflow_portal_users_v1', 'leadflow_portal_users_v2', 'leadflow_portal_users_v3', 'leadflow_portal_users_v4',
    'leadflow_portal_roles_v1', 'leadflow_portal_roles_v2', 'leadflow_portal_roles_v3', 'leadflow_portal_roles_v4',
    'leadflow_portal_shifts_v1', 'leadflow_portal_shifts_v2', 'leadflow_portal_shifts_v3', 'leadflow_portal_shifts_v4',
    'leadflow_audit_logs_v1', 'leadflow_audit_logs_v2', 'leadflow_audit_logs_v3', 'leadflow_audit_logs_v4',
    'leadflow_active_portal_user_v1', 'leadflow_active_portal_user_v2', 'leadflow_active_portal_user_v3', 'leadflow_active_portal_user_v4',
  ];
  legacyKeys.forEach(k => localStorage.removeItem(k));
} catch (e) {
  // ignore
}

export const DEFAULT_PERMISSIONS_ALL: UserPermissions = {
  canViewLeads: true,
  canManagePipeline: true,
  canViewLeadAnalytics: true,
  canManageTeam: true,
  canBuildInvoice: true,
  canViewInvoices: true,
  canDeleteInvoices: true,
  canViewRevenueReports: true,
  canAccessFluidStack: true,
  canManageRenewals: true,
  canManageSettings: true,
  canManageStaff: true,
};

export const DEFAULT_PERMISSIONS_STAFF: UserPermissions = {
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
};

// ONLY 2 Core Roles: Owner / Administrator and Staff
export const DEFAULT_ROLES: RoleItem[] = [
  {
    id: 'role-owner',
    code: 'owner',
    name: 'Owner / Administrator',
    roleTitle: 'Store Owner & Administrator',
    avatarColor: 'bg-[#5B21B6]',
    defaultPermissions: DEFAULT_PERMISSIONS_ALL,
  },
  {
    id: 'role-staff',
    code: 'staff',
    name: 'Staff',
    roleTitle: 'CRM Operations Staff',
    avatarColor: 'bg-[#0284C7]',
    defaultPermissions: DEFAULT_PERMISSIONS_STAFF,
  },
];

export const DEFAULT_SHIFTS: ShiftItem[] = [
  { id: 'shift-1', name: 'Morning (8 AM - 2 PM)', timing: '08:00 AM - 02:00 PM' },
  { id: 'shift-2', name: 'Evening (2 PM - 9 PM)', timing: '02:00 PM - 09:00 PM' },
  { id: 'shift-3', name: 'Night (9 PM - 5 AM)', timing: '09:00 PM - 05:00 AM' },
  { id: 'shift-4', name: 'Full Day (9 AM - 6 PM)', timing: '09:00 AM - 06:00 PM' },
];

export const DEFAULT_USERS: PortalUser[] = [
  {
    id: 'user-admin',
    name: 'Rajesh D',
    username: 'admin',
    role: 'owner',
    roleTitle: 'Store Owner & Administrator',
    mobile: '8220025350',
    email: 'accounts@lucidargo.com',
    pin: '1234',
    avatarColor: 'bg-[#5B21B6]',
    status: 'active',
    shift: 'Morning (8 AM - 2 PM)',
    permissions: DEFAULT_PERMISSIONS_ALL,
    lastLogin: new Date().toISOString(),
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'user-vino',
    name: 'Vino',
    username: 'vino',
    role: 'staff',
    roleTitle: 'Creative Designer',
    mobile: '9876543211',
    email: 'vino@lucidargo.com',
    pin: '5566',
    avatarColor: 'bg-[#7C3AED]',
    status: 'active',
    shift: 'Full Day (9 AM - 6 PM)',
    permissions: {
      ...DEFAULT_PERMISSIONS_STAFF,
      canViewLeads: true,
      canManagePipeline: true,
      canBuildInvoice: true,
      canViewInvoices: true,
      canAccessFluidStack: true,
      canManageRenewals: true,
    },
    lastLogin: new Date(Date.now() - 3600000 * 2).toISOString(),
    createdAt: '2026-03-20T12:38:40Z',
  },
  {
    id: 'user-sara',
    name: 'Sara',
    username: 'sara',
    role: 'staff',
    roleTitle: 'Creative Designer',
    mobile: '9876543212',
    email: 'sara@lucidargo.com',
    pin: '7788',
    avatarColor: 'bg-[#8B5CF6]',
    status: 'active',
    shift: 'Full Day (9 AM - 6 PM)',
    permissions: {
      ...DEFAULT_PERMISSIONS_STAFF,
      canViewLeads: true,
      canManagePipeline: true,
      canBuildInvoice: true,
      canViewInvoices: true,
      canAccessFluidStack: true,
      canManageRenewals: true,
    },
    lastLogin: new Date(Date.now() - 3600000 * 4).toISOString(),
    createdAt: '2026-03-21T17:20:55Z',
  },
  {
    id: 'user-deepak',
    name: 'Deepak S',
    username: 'deepak',
    role: 'staff',
    roleTitle: 'Lead Flow Specialist',
    mobile: '9842154321',
    email: 'deepak@lucidargo.com',
    pin: '2244',
    avatarColor: 'bg-[#0284C7]',
    status: 'active',
    shift: 'Morning (8 AM - 2 PM)',
    permissions: DEFAULT_PERMISSIONS_STAFF,
    lastLogin: new Date(Date.now() - 3600000 * 7).toISOString(),
    createdAt: '2026-02-01T10:30:00Z',
  },
];

export const DEFAULT_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'LOG-9912',
    timestamp: new Date().toISOString(),
    operator: 'Rajesh D',
    operatorRole: 'Store Owner & Administrator',
    actionType: 'AUTH',
    module: 'auth',
    title: 'Terminal Session Initialized',
    details: 'Primary administrator authenticated with unrestricted multi-module access',
  },
  {
    id: 'LOG-9911',
    timestamp: new Date(Date.now() - 600000).toISOString(),
    operator: 'Vino',
    operatorRole: 'Creative Designer',
    actionType: 'CREATE',
    module: 'billing',
    entityId: '#RVX-2026-001',
    title: 'Tax Invoice Built #RVX-2026-001',
    details: 'Generated invoice for Sri Venkateshwara Steel, Total: ₹20,000.00 with SBI Palanichettipatti banking',
  },
  {
    id: 'LOG-9910',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    operator: 'Sara',
    operatorRole: 'Creative Designer',
    actionType: 'UPDATE',
    module: 'renewals',
    entityId: 'REN-7721',
    title: 'Fluid Stack Renewal Recorded',
    details: 'Extended active cloud hosting domain subscription in Web App Suite',
  },
  {
    id: 'LOG-9909',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    operator: 'Rajesh D',
    operatorRole: 'Store Owner & Administrator',
    actionType: 'SWITCH_OPERATOR',
    module: 'staff',
    title: 'Operator Shift Handover Executed',
    details: 'Active operator switched to Vino (Creative Designer) for Full Day shift',
  },
  {
    id: 'LOG-9908',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    operator: 'Deepak S',
    operatorRole: 'Lead Flow Specialist',
    actionType: 'UPDATE',
    module: 'leads',
    entityId: 'LEAD-4029',
    title: 'Pipeline Lead Advanced',
    details: 'Progressed client opportunity to Negotiation stage in Kanban board',
  },
];

export const useStore = () => {
  // Portal Users
  const [portalUsers, setPortalUsers] = useState<PortalUser[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_USERS;
  });

  // Active Portal User
  const [activePortalUser, setActivePortalUser] = useState<PortalUser>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_USER);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_USERS[0];
  });

  // Portal Roles (strictly Owner / Administrator and Staff)
  const [portalRoles, setPortalRoles] = useState<RoleItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ROLES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // If legacy roles exist like 'cashier', filter or reset to only Owner / Administrator and Staff
          const validRoles = parsed.filter((r: RoleItem) => r.code === 'owner' || r.code === 'staff');
          if (validRoles.length >= 2) return validRoles;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_ROLES;
  });

  // Portal Shifts
  const [portalShifts, setPortalShifts] = useState<ShiftItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SHIFTS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_SHIFTS;
  });

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_AUDIT_LOGS;
  });

  // Latest Alert
  const [latestAlert, setLatestAlert] = useState<AuditLogEntry | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LATEST_ALERT);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_AUDIT_LOGS[1];
  });

  // Synchronize state with LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(portalUsers));
    } catch (e) {
      console.error(e);
    }
  }, [portalUsers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, JSON.stringify(activePortalUser));
    } catch (e) {
      console.error(e);
    }
  }, [activePortalUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROLES, JSON.stringify(portalRoles));
    } catch (e) {
      console.error(e);
    }
  }, [portalRoles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SHIFTS, JSON.stringify(portalShifts));
    } catch (e) {
      console.error(e);
    }
  }, [portalShifts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs));
    } catch (e) {
      console.error(e);
    }
  }, [auditLogs]);

  useEffect(() => {
    try {
      if (latestAlert) {
        localStorage.setItem(STORAGE_KEYS.LATEST_ALERT, JSON.stringify(latestAlert));
      } else {
        localStorage.removeItem(STORAGE_KEYS.LATEST_ALERT);
      }
    } catch (e) {
      console.error(e);
    }
  }, [latestAlert]);

  // Record an audit log entry
  const recordAudit = useCallback(
    (actionType: string, module: string, title: string, details: string, entityId?: string) => {
      const newEntry: AuditLogEntry = {
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString(),
        operator: activePortalUser.name,
        operatorRole: activePortalUser.roleTitle,
        actionType,
        module,
        entityId,
        title,
        details,
      };

      setAuditLogs((prev) => [newEntry, ...prev]);
      setLatestAlert(newEntry);
    },
    [activePortalUser]
  );

  // Switch Active User
  const switchActiveUser = useCallback(
    (userId: string) => {
      const target = portalUsers.find((u) => u.id === userId);
      if (target) {
        const updatedTarget = {
          ...target,
          lastLogin: new Date().toISOString(),
        };
        setActivePortalUser(updatedTarget);
        setPortalUsers((prev) => prev.map((u) => (u.id === userId ? updatedTarget : u)));
        recordAudit(
          'AUTH',
          'auth',
          `Active Operator Switched to ${target.name}`,
          `Handed over terminal session to ${target.name} (${target.roleTitle})`
        );
      }
    },
    [portalUsers, recordAudit]
  );

  // Add Portal User
  const addPortalUser = useCallback(
    (userData: Omit<PortalUser, 'id'>) => {
      const id = `user-${Date.now()}`;
      const newUser: PortalUser = {
        ...userData,
        id,
        createdAt: new Date().toISOString(),
        lastLogin: undefined,
      };
      setPortalUsers((prev) => [newUser, ...prev]);
      recordAudit(
        'CREATE',
        'staff',
        `Registered Staff Member: ${newUser.name}`,
        `Created staff profile for @${newUser.username} with role ${newUser.roleTitle}`
      );
    },
    [recordAudit]
  );

  // Update Portal User
  const updatePortalUser = useCallback(
    (updatedUser: PortalUser) => {
      setPortalUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
      if (activePortalUser.id === updatedUser.id) {
        setActivePortalUser(updatedUser);
      }
      recordAudit(
        'UPDATE',
        'staff',
        `Updated Staff Profile: ${updatedUser.name}`,
        `Saved profile, shift (${updatedUser.shift}) and access permissions for @${updatedUser.username}`
      );
    },
    [activePortalUser.id, recordAudit]
  );

  // Delete Portal User
  const deletePortalUser = useCallback(
    (userId: string) => {
      const target = portalUsers.find((u) => u.id === userId);
      if (!target) return;
      setPortalUsers((prev) => prev.filter((u) => u.id !== userId));
      recordAudit(
        'DELETE',
        'staff',
        `Removed Staff Member: ${target.name}`,
        `Revoked all credentials and removed user account for @${target.username}`
      );
    },
    [portalUsers, recordAudit]
  );

  // Add Portal Role
  const addPortalRole = useCallback(
    (roleData: Omit<RoleItem, 'id'>) => {
      const id = `role-${Date.now()}`;
      const newRole: RoleItem = {
        ...roleData,
        id,
      };
      setPortalRoles((prev) => [...prev, newRole]);
      recordAudit(
        'CREATE',
        'settings',
        `Created Role: ${newRole.name}`,
        `Defined role permissions for ${newRole.roleTitle}`
      );
    },
    [recordAudit]
  );

  // Update Portal Role
  const updatePortalRole = useCallback(
    (updatedRole: RoleItem) => {
      setPortalRoles((prev) => prev.map((r) => (r.id === updatedRole.id ? updatedRole : r)));
      recordAudit(
        'UPDATE',
        'settings',
        `Modified Role: ${updatedRole.name}`,
        `Updated role title to ${updatedRole.roleTitle}`
      );
    },
    [recordAudit]
  );

  // Delete Portal Role
  const deletePortalRole = useCallback(
    (roleId: string) => {
      const target = portalRoles.find((r) => r.id === roleId);
      if (!target) return;
      setPortalRoles((prev) => prev.filter((r) => r.id !== roleId));
      recordAudit(
        'DELETE',
        'settings',
        `Deleted Role: ${target.name}`,
        `Removed role definition ${target.roleTitle}`
      );
    },
    [portalRoles, recordAudit]
  );

  // Add Portal Shift
  const addPortalShift = useCallback(
    (shiftData: Omit<ShiftItem, 'id'>) => {
      const id = `shift-${Date.now()}`;
      const newShift: ShiftItem = {
        ...shiftData,
        id,
      };
      setPortalShifts((prev) => [...prev, newShift]);
      recordAudit(
        'CREATE',
        'settings',
        `Created Shift Schedule: ${newShift.name}`,
        `Configured working timings (${newShift.timing})`
      );
    },
    [recordAudit]
  );

  // Update Portal Shift
  const updatePortalShift = useCallback(
    (updatedShift: ShiftItem) => {
      setPortalShifts((prev) => prev.map((s) => (s.id === updatedShift.id ? updatedShift : s)));
      recordAudit(
        'UPDATE',
        'settings',
        `Modified Shift: ${updatedShift.name}`,
        `Updated timings to ${updatedShift.timing}`
      );
    },
    [recordAudit]
  );

  // Delete Portal Shift
  const deletePortalShift = useCallback(
    (shiftId: string) => {
      const target = portalShifts.find((s) => s.id === shiftId);
      if (!target) return;
      setPortalShifts((prev) => prev.filter((s) => s.id !== shiftId));
      recordAudit(
        'DELETE',
        'settings',
        `Deleted Shift: ${target.name}`,
        `Removed shift configuration (${target.timing})`
      );
    },
    [portalShifts, recordAudit]
  );

  // Dismiss Latest Alert
  const dismissLatestAlert = useCallback(() => {
    setLatestAlert(null);
  }, []);

  // Clear Audit Logs
  const clearAuditLogs = useCallback(() => {
    setAuditLogs([]);
    setLatestAlert(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
      localStorage.removeItem(STORAGE_KEYS.LATEST_ALERT);
    } catch (e) {
      console.error(e);
    }
  }, []);

  return {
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
    invoices: [],
    courierBookings: [],
    auditLogs,
    latestAlert,
    dismissLatestAlert,
    clearAuditLogs,
  };
};

export default useStore;

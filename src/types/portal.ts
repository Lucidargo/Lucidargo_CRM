export interface UserPermissions {
  // Leads Flow
  canViewLeads: boolean;
  canManagePipeline: boolean;
  canViewLeadAnalytics: boolean;
  canManageTeam: boolean;

  // Billing Log
  canBuildInvoice: boolean;
  canViewInvoices: boolean;
  canDeleteInvoices: boolean;
  canViewRevenueReports: boolean;

  // Fluid Stack
  canAccessFluidStack: boolean;
  canManageRenewals: boolean;

  // Settings & Administration
  canManageSettings: boolean;
  canManageStaff: boolean;
}

export type UserStatus = 'active' | 'on_break' | 'inactive';

export type UserRole = string;

export interface PortalUser {
  id: string;
  name: string;
  username: string;
  role: string;
  roleTitle: string;
  mobile?: string;
  email?: string;
  pin?: string;
  avatarColor?: string;
  status: UserStatus;
  shift?: string;
  permissions: UserPermissions;
  lastLogin?: string;
  createdAt?: string;
}

export interface RoleItem {
  id: string;
  name: string;
  code: string;
  roleTitle: string;
  avatarColor?: string;
  defaultPermissions: UserPermissions;
}

export interface ShiftItem {
  id: string;
  name: string;
  timing: string;
}

export type AuditActionType =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'PAYMENT'
  | 'AUTH'
  | 'LOGIN'
  | 'SWITCH_OPERATOR'
  | 'PRINT'
  | 'BILLING'
  | string;

export type AuditModule =
  | 'leads'
  | 'pipeline'
  | 'billing'
  | 'invoices'
  | 'fluidstack'
  | 'renewals'
  | 'staff'
  | 'settings'
  | 'auth'
  | string;

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  operator: string;
  operatorRole?: string;
  actionType: AuditActionType;
  module: AuditModule;
  entityId?: string;
  title: string;
  details: string;
}

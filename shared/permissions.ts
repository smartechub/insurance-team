export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  DATA_ENTRY: 'data_entry',
  VIEWER: 'viewer',
  AUDITOR: 'auditor'
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

export const PERMISSIONS = {
  // Life Insurance Permissions
  LIFE_INSURANCE_VIEW: 'life_insurance:view',
  LIFE_INSURANCE_CREATE: 'life_insurance:create',
  LIFE_INSURANCE_EDIT: 'life_insurance:edit',
  LIFE_INSURANCE_DELETE: 'life_insurance:delete',
  LIFE_INSURANCE_IMPORT: 'life_insurance:import',
  LIFE_INSURANCE_EXPORT: 'life_insurance:export',
  
  // Hospicase Permissions
  HOSPICASE_VIEW: 'hospicase:view',
  HOSPICASE_CREATE: 'hospicase:create',
  HOSPICASE_EDIT: 'hospicase:edit',
  HOSPICASE_DELETE: 'hospicase:delete',
  HOSPICASE_IMPORT: 'hospicase:import',
  HOSPICASE_EXPORT: 'hospicase:export',
  
  // Master Sheet Permissions
  MASTER_SHEET_VIEW: 'master_sheet:view',
  MASTER_SHEET_CREATE: 'master_sheet:create',
  MASTER_SHEET_EDIT: 'master_sheet:edit',
  MASTER_SHEET_DELETE: 'master_sheet:delete',
  MASTER_SHEET_IMPORT: 'master_sheet:import',
  MASTER_SHEET_EXPORT: 'master_sheet:export',
  
  // User Management Permissions
  USER_VIEW: 'user:view',
  USER_CREATE: 'user:create',
  USER_EDIT: 'user:edit',
  USER_DELETE: 'user:delete',
  
  // Audit Permissions
  AUDIT_VIEW: 'audit:view',
  
  // Dashboard Permissions
  DASHBOARD_VIEW: 'dashboard:view',
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Define role-based permissions
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.ADMIN]: [
    // Full access to everything
    PERMISSIONS.LIFE_INSURANCE_VIEW,
    PERMISSIONS.LIFE_INSURANCE_CREATE,
    PERMISSIONS.LIFE_INSURANCE_EDIT,
    PERMISSIONS.LIFE_INSURANCE_DELETE,
    PERMISSIONS.LIFE_INSURANCE_IMPORT,
    PERMISSIONS.LIFE_INSURANCE_EXPORT,
    
    PERMISSIONS.HOSPICASE_VIEW,
    PERMISSIONS.HOSPICASE_CREATE,
    PERMISSIONS.HOSPICASE_EDIT,
    PERMISSIONS.HOSPICASE_DELETE,
    PERMISSIONS.HOSPICASE_IMPORT,
    PERMISSIONS.HOSPICASE_EXPORT,
    
    PERMISSIONS.MASTER_SHEET_VIEW,
    PERMISSIONS.MASTER_SHEET_CREATE,
    PERMISSIONS.MASTER_SHEET_EDIT,
    PERMISSIONS.MASTER_SHEET_DELETE,
    PERMISSIONS.MASTER_SHEET_IMPORT,
    PERMISSIONS.MASTER_SHEET_EXPORT,
    
    PERMISSIONS.USER_VIEW,
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_EDIT,
    PERMISSIONS.USER_DELETE,
    
    PERMISSIONS.AUDIT_VIEW,
    PERMISSIONS.DASHBOARD_VIEW,
  ],
  
  [ROLES.MANAGER]: [
    // Can view, create, edit, import, and export records but cannot delete or manage users
    PERMISSIONS.LIFE_INSURANCE_VIEW,
    PERMISSIONS.LIFE_INSURANCE_CREATE,
    PERMISSIONS.LIFE_INSURANCE_EDIT,
    PERMISSIONS.LIFE_INSURANCE_IMPORT,
    PERMISSIONS.LIFE_INSURANCE_EXPORT,
    
    PERMISSIONS.HOSPICASE_VIEW,
    PERMISSIONS.HOSPICASE_CREATE,
    PERMISSIONS.HOSPICASE_EDIT,
    PERMISSIONS.HOSPICASE_IMPORT,
    PERMISSIONS.HOSPICASE_EXPORT,
    
    PERMISSIONS.MASTER_SHEET_VIEW,
    PERMISSIONS.MASTER_SHEET_CREATE,
    PERMISSIONS.MASTER_SHEET_EDIT,
    PERMISSIONS.MASTER_SHEET_IMPORT,
    PERMISSIONS.MASTER_SHEET_EXPORT,
    
    PERMISSIONS.DASHBOARD_VIEW,
  ],
  
  [ROLES.DATA_ENTRY]: [
    // Can view, create, and edit records but cannot import/export or delete
    PERMISSIONS.LIFE_INSURANCE_VIEW,
    PERMISSIONS.LIFE_INSURANCE_CREATE,
    PERMISSIONS.LIFE_INSURANCE_EDIT,
    
    PERMISSIONS.HOSPICASE_VIEW,
    PERMISSIONS.HOSPICASE_CREATE,
    PERMISSIONS.HOSPICASE_EDIT,
    
    PERMISSIONS.MASTER_SHEET_VIEW,
    PERMISSIONS.MASTER_SHEET_CREATE,
    PERMISSIONS.MASTER_SHEET_EDIT,
    
    PERMISSIONS.DASHBOARD_VIEW,
  ],
  
  [ROLES.VIEWER]: [
    // Can only view records and dashboard
    PERMISSIONS.LIFE_INSURANCE_VIEW,
    PERMISSIONS.LIFE_INSURANCE_EXPORT,
    
    PERMISSIONS.HOSPICASE_VIEW,
    PERMISSIONS.HOSPICASE_EXPORT,
    
    PERMISSIONS.MASTER_SHEET_VIEW,
    PERMISSIONS.MASTER_SHEET_EXPORT,
    
    PERMISSIONS.DASHBOARD_VIEW,
  ],
  
  [ROLES.AUDITOR]: [
    // Can view records, audit logs, and dashboard
    PERMISSIONS.LIFE_INSURANCE_VIEW,
    PERMISSIONS.LIFE_INSURANCE_EXPORT,
    
    PERMISSIONS.HOSPICASE_VIEW,
    PERMISSIONS.HOSPICASE_EXPORT,
    
    PERMISSIONS.MASTER_SHEET_VIEW,
    PERMISSIONS.MASTER_SHEET_EXPORT,
    
    PERMISSIONS.AUDIT_VIEW,
    PERMISSIONS.DASHBOARD_VIEW,
  ],
};

// Helper function to check if a user has a specific permission
export function hasPermission(userRole: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[userRole]?.includes(permission) || false;
}

// Helper function to check if a user has any of the specified permissions
export function hasAnyPermission(userRole: Role, permissions: Permission[]): boolean {
  return permissions.some(permission => hasPermission(userRole, permission));
}

// Helper function to get all permissions for a role
export function getRolePermissions(userRole: Role): Permission[] {
  return ROLE_PERMISSIONS[userRole] || [];
}
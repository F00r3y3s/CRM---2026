export type Permission =
  | "contacts:read" | "contacts:write" | "contacts:delete"
  | "companies:read" | "companies:write" | "companies:delete"
  | "deals:read" | "deals:write" | "deals:delete"
  | "activities:read" | "activities:write"
  | "leads:read" | "leads:write"
  | "settings:read" | "settings:write"
  | "team:manage"
  | "audit:read"
  | "email:draft" | "email:approve";

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  OWNER: [
    "contacts:read", "contacts:write", "contacts:delete",
    "companies:read", "companies:write", "companies:delete",
    "deals:read", "deals:write", "deals:delete",
    "activities:read", "activities:write",
    "leads:read", "leads:write",
    "settings:read", "settings:write",
    "team:manage", "audit:read",
    "email:draft", "email:approve",
  ],
  ADMIN: [
    "contacts:read", "contacts:write", "contacts:delete",
    "companies:read", "companies:write", "companies:delete",
    "deals:read", "deals:write", "deals:delete",
    "activities:read", "activities:write",
    "leads:read", "leads:write",
    "settings:read", "settings:write",
    "team:manage", "audit:read",
    "email:draft", "email:approve",
  ],
  MANAGER: [
    "contacts:read", "contacts:write",
    "companies:read", "companies:write",
    "deals:read", "deals:write",
    "activities:read", "activities:write",
    "leads:read", "leads:write",
    "settings:read",
    "audit:read",
    "email:draft", "email:approve",
  ],
  REP: [
    "contacts:read", "contacts:write",
    "companies:read",
    "deals:read", "deals:write",
    "activities:read", "activities:write",
    "leads:read",
    "email:draft",
  ],
};

export function hasPermission(role: string, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function checkPermission(role: string, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new Error(`Permission denied: ${permission}`);
  }
}

export function getPermissions(role: string): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

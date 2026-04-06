import { Role } from '@prisma/client';

export const rolePermissions = {
  [Role.SUPER_ADMIN]: ['dashboard:view', 'applications:manage', 'services:manage', 'doctors:manage', 'reviews:manage', 'faq:manage', 'settings:manage', 'users:manage'],
  [Role.ADMIN]: ['dashboard:view', 'applications:manage', 'services:manage', 'doctors:manage', 'reviews:manage', 'faq:manage', 'settings:manage'],
  [Role.MANAGER]: ['dashboard:view', 'applications:manage']
} as const;

export function hasPermission(role: Role, permission: string) {
  return rolePermissions[role].includes(permission as never);
}

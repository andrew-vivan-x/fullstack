import type { UserRole } from '../users/users.service.js';

/** What the JwtAuthGuard attaches to `request.user`. */
export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  jti: string;
  /** access token expiry, seconds since epoch */
  exp: number;
}

/** Only these roles may sign in to this admin-only application. */
export const ADMIN_ROLES: readonly UserRole[] = ['admin', 'superadmin'];
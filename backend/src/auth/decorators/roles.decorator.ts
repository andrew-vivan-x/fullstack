import { SetMetadata } from '@nestjs/common';
import type { UserRole } from '../../users/users.service.js';

export const ROLES_KEY = 'roles';
/** Restrict a route to specific roles, e.g. @Roles('superadmin'). */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
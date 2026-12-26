import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../enums/user-role.enum';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

/** Every role except CUSTOMER */
export const STAFF_ROLES = Object.values(UserRole).filter(
  (role) => role !== UserRole.CUSTOMER,
);

export const StaffOnly = () => Roles(...STAFF_ROLES);

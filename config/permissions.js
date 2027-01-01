export const PERMISSIONS = {
  customer: [],
  staff: [
    'restaurant:write',
    'menu:write',
    'order:manage',
    'review:moderate',
    'driver:manage',
  ],
  admin: [
    'restaurant:write',
    'restaurant:delete',
    'menu:write',
    'order:manage',
    'review:moderate',
    'driver:manage',
    'user:manage',
  ],
};

export const hasPermission = (role, permission) =>
  PERMISSIONS[role]?.includes(permission) ?? false;

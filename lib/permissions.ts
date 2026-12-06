/**
 * Permission bit flags for role-based access control
 */
export const PERMISSION_BITS = {
  CREDIT_ACCESS: 1,
  AGENT_FILTER: 2,
  AGENTS_LIST: 4,
  SETTINGS: 8,
  REPORTS: 32,
  SUB_AGENCY: 64,
  COMMISSION_STRUCTURE: 128,
  PAYMENTS: 512,
  ADMIN_ACCESS: 4096,
} as const;

export type PermissionBit =
  (typeof PERMISSION_BITS)[keyof typeof PERMISSION_BITS];

/**
 * Check if a specific permission bit is set in the role value
 * @param roleValue - The role value bitmask (e.g., 65535)
 * @param bit - The permission bit to check
 * @returns true if the permission is granted
 */
export const hasPermission = (
  roleValue: number,
  bit: PermissionBit
): boolean => {
  return (roleValue & bit) !== 0;
};

/**
 * Check if multiple permission bits are all set
 * @param roleValue - The role value bitmask
 * @param bits - Array of permission bits to check
 * @returns true if all permissions are granted
 */
export const hasAllPermissions = (
  roleValue: number,
  bits: PermissionBit[]
): boolean => {
  return bits.every((bit) => hasPermission(roleValue, bit));
};

/**
 * Check if any of the permission bits are set
 * @param roleValue - The role value bitmask
 * @param bits - Array of permission bits to check
 * @returns true if any permission is granted
 */
export const hasAnyPermission = (
  roleValue: number,
  bits: PermissionBit[]
): boolean => {
  return bits.some((bit) => hasPermission(roleValue, bit));
};

/**
 * Convert role value to an array of granted permission bits
 * @param roleValue - The role value bitmask
 * @returns Array of permission bit values that are set
 */
export const getGrantedPermissions = (roleValue: number): PermissionBit[] => {
  const grantedPermissions: PermissionBit[] = [];
  Object.values(PERMISSION_BITS).forEach((bit) => {
    if (hasPermission(roleValue, bit)) {
      grantedPermissions.push(bit);
    }
  });
  return grantedPermissions;
};

/**
 * Check if user is admin based on is_default_admin flag or admin access bit
 * @param isDefaultAdmin - The is_default_admin value from API
 * @param roleValue - The role value bitmask
 * @returns true if user has admin privileges
 */
export const isAdmin = (isDefaultAdmin: number, roleValue: number): boolean => {
  return (
    isDefaultAdmin === 1 ||
    hasPermission(roleValue, PERMISSION_BITS.ADMIN_ACCESS)
  );
};

/**
 * Get permission status for all permission categories
 * @param roleValue - The role value bitmask
 * @param isDefaultAdmin - The is_default_admin value from API
 * @returns Object with permission status for each category
 */
export const getPermissionStatus = (
  roleValue: number,
  isDefaultAdmin: number
) => {
  const isAdminUser = isAdmin(isDefaultAdmin, roleValue);

  return {
    isAdmin: isAdminUser,
    canAccessAgents:
      isAdminUser || hasPermission(roleValue, PERMISSION_BITS.AGENTS_LIST),
    canAccessSettings:
      isAdminUser || hasPermission(roleValue, PERMISSION_BITS.SETTINGS),
    canAccessReports:
      isAdminUser || hasPermission(roleValue, PERMISSION_BITS.REPORTS),
    canAccessSubAgency:
      isAdminUser || hasPermission(roleValue, PERMISSION_BITS.SUB_AGENCY),
    canAccessCommission:
      isAdminUser ||
      hasPermission(roleValue, PERMISSION_BITS.COMMISSION_STRUCTURE),
    canAccessPayments:
      isAdminUser || hasPermission(roleValue, PERMISSION_BITS.PAYMENTS),
    canAccessCredit:
      isAdminUser || hasPermission(roleValue, PERMISSION_BITS.CREDIT_ACCESS),
    canUseAgentFilter:
      isAdminUser || hasPermission(roleValue, PERMISSION_BITS.AGENT_FILTER),
    // Combined permissions
    showCapAndBalance:
      isAdminUser ||
      hasAllPermissions(roleValue, [
        PERMISSION_BITS.CREDIT_ACCESS,
        PERMISSION_BITS.REPORTS,
      ]) ||
      hasPermission(roleValue, PERMISSION_BITS.CREDIT_ACCESS) ||
      hasPermission(roleValue, PERMISSION_BITS.REPORTS),
    showCreditOnly:
      !isAdminUser &&
      hasPermission(roleValue, PERMISSION_BITS.CREDIT_ACCESS) &&
      !hasPermission(roleValue, PERMISSION_BITS.REPORTS),
    showReportsOnly:
      !isAdminUser &&
      hasPermission(roleValue, PERMISSION_BITS.REPORTS) &&
      !hasPermission(roleValue, PERMISSION_BITS.CREDIT_ACCESS),
    roleValue,
    grantedPermissions: getGrantedPermissions(roleValue),
  };
};

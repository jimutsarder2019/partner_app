import { useAuth } from "@/contexts/AuthContext";
import type { PermissionBit } from "@/lib/permissions";
import { PERMISSION_BITS, hasPermission } from "@/lib/permissions";

/**
 * Custom hook to access and check user permissions
 * @returns Object with permission status and helper functions
 */
export const usePermissions = () => {
  const { permissions, rawPermissions } = useAuth();

  /**
   * Check if user has a specific permission
   * @param bit - The permission bit to check
   * @returns true if user has the permission
   */
  const checkPermission = (bit: PermissionBit): boolean => {
    if (!rawPermissions) return false;
    return hasPermission(rawPermissions.role_value, bit);
  };

  /**
   * Check if user has multiple permissions (all required)
   * @param bits - Array of permission bits to check
   * @returns true if user has all permissions
   */
  const checkAllPermissions = (bits: PermissionBit[]): boolean => {
    if (!rawPermissions) return false;
    return bits.every((bit) => hasPermission(rawPermissions.role_value, bit));
  };

  /**
   * Check if user has any of the given permissions
   * @param bits - Array of permission bits to check
   * @returns true if user has any of the permissions
   */
  const checkAnyPermission = (bits: PermissionBit[]): boolean => {
    if (!rawPermissions) return false;
    return bits.some((bit) => hasPermission(rawPermissions.role_value, bit));
  };

  return {
    // Pre-computed permission status
    permissions,
    rawPermissions,

    // Helper functions for checking specific permissions
    checkPermission,
    checkAllPermissions,
    checkAnyPermission,

    // Quick access to common permission checks
    isAdmin: permissions?.isAdmin ?? false,
    canAccessAgents: permissions?.canAccessAgents ?? false,
    canAccessSettings: permissions?.canAccessSettings ?? false,
    canAccessReports: permissions?.canAccessReports ?? false,
    canAccessSubAgency: permissions?.canAccessSubAgency ?? false,
    canAccessCommission: permissions?.canAccessCommission ?? false,
    canAccessPayments: permissions?.canAccessPayments ?? false,
    canAccessCredit: permissions?.canAccessCredit ?? false,
    canUseAgentFilter: permissions?.canUseAgentFilter ?? false,
    showCapAndBalance: permissions?.showCapAndBalance ?? false,
    showCreditOnly: permissions?.showCreditOnly ?? false,
    showReportsOnly: permissions?.showReportsOnly ?? false,

    // Permission bits for reference
    PERMISSIONS: PERMISSION_BITS,
  };
};

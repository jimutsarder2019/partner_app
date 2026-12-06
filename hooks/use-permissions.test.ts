import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";

/**
 * usePermissions reads pre-computed status + raw permissions from AuthContext.
 * We mock useAuth so no provider/network is needed.
 */
const auth = vi.hoisted(() => ({
	value: { permissions: null as unknown, rawPermissions: null as unknown },
}));

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth.value }));

import { usePermissions } from "@/hooks/use-permissions";
import { PERMISSION_BITS, getPermissionStatus } from "@/lib/permissions";

beforeEach(() => {
	auth.value = { permissions: null, rawPermissions: null };
});

describe("usePermissions", () => {
	it("defaults every shortcut and check to false when there are no permissions", () => {
		const { result } = renderHook(() => usePermissions());
		expect(result.current.isAdmin).toBe(false);
		expect(result.current.canAccessCredit).toBe(false);
		expect(result.current.checkPermission(PERMISSION_BITS.CREDIT_ACCESS)).toBe(false);
		expect(result.current.checkAllPermissions([PERMISSION_BITS.CREDIT_ACCESS])).toBe(false);
		expect(result.current.checkAnyPermission([PERMISSION_BITS.CREDIT_ACCESS])).toBe(false);
	});

	it("reflects computed status and runtime bit checks when permissions exist", () => {
		auth.value = {
			permissions: getPermissionStatus(PERMISSION_BITS.CREDIT_ACCESS, 0),
			rawPermissions: { role_value: PERMISSION_BITS.CREDIT_ACCESS, is_default_admin: 0 },
		};

		const { result } = renderHook(() => usePermissions());

		expect(result.current.isAdmin).toBe(false);
		expect(result.current.canAccessCredit).toBe(true);
		expect(result.current.showCreditOnly).toBe(true);
		expect(result.current.checkPermission(PERMISSION_BITS.CREDIT_ACCESS)).toBe(true);
		expect(result.current.checkPermission(PERMISSION_BITS.REPORTS)).toBe(false);
		expect(result.current.PERMISSIONS).toBe(PERMISSION_BITS);
	});
});

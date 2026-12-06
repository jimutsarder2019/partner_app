import { describe, it, expect } from "vitest";
import {
	PERMISSION_BITS,
	hasPermission,
	hasAllPermissions,
	hasAnyPermission,
	getGrantedPermissions,
	isAdmin,
	getPermissionStatus,
} from "@/lib/permissions";

/**
 * Pure bitmask logic — no mocks. Covers the bit checks plus the derived
 * permission-status object the app uses to gate navigation/features.
 */

const {
	CREDIT_ACCESS,
	AGENT_FILTER,
	AGENTS_LIST,
	SETTINGS,
	REPORTS,
	SUB_AGENCY,
	COMMISSION_STRUCTURE,
	PAYMENTS,
	ADMIN_ACCESS,
} = PERMISSION_BITS;

describe("hasPermission", () => {
	it("returns true only when the bit is set", () => {
		expect(hasPermission(CREDIT_ACCESS, CREDIT_ACCESS)).toBe(true);
		expect(hasPermission(CREDIT_ACCESS | REPORTS, REPORTS)).toBe(true);
		expect(hasPermission(0, CREDIT_ACCESS)).toBe(false);
		expect(hasPermission(REPORTS, CREDIT_ACCESS)).toBe(false);
	});
});

describe("hasAllPermissions / hasAnyPermission", () => {
	it("hasAllPermissions requires every bit", () => {
		const value = CREDIT_ACCESS | REPORTS;
		expect(hasAllPermissions(value, [CREDIT_ACCESS, REPORTS])).toBe(true);
		expect(hasAllPermissions(value, [CREDIT_ACCESS, SETTINGS])).toBe(false);
		expect(hasAllPermissions(value, [])).toBe(true); // vacuously true
	});

	it("hasAnyPermission requires at least one bit", () => {
		const value = CREDIT_ACCESS;
		expect(hasAnyPermission(value, [CREDIT_ACCESS, SETTINGS])).toBe(true);
		expect(hasAnyPermission(value, [SETTINGS, REPORTS])).toBe(false);
		expect(hasAnyPermission(value, [])).toBe(false);
	});
});

describe("getGrantedPermissions", () => {
	it("lists exactly the bits that are set", () => {
		expect(getGrantedPermissions(0)).toEqual([]);
		expect(getGrantedPermissions(CREDIT_ACCESS | REPORTS)).toEqual([CREDIT_ACCESS, REPORTS]);
	});

	it("returns every defined bit when all are set", () => {
		const all = Object.values(PERMISSION_BITS).reduce((acc, b) => acc | b, 0);
		expect(getGrantedPermissions(all)).toEqual(Object.values(PERMISSION_BITS));
	});
});

describe("isAdmin", () => {
	it("is true when is_default_admin is 1, regardless of role value", () => {
		expect(isAdmin(1, 0)).toBe(true);
	});

	it("is true when the ADMIN_ACCESS bit is set", () => {
		expect(isAdmin(0, ADMIN_ACCESS)).toBe(true);
	});

	it("is false for a non-admin with no admin bit", () => {
		expect(isAdmin(0, CREDIT_ACCESS)).toBe(false);
		expect(isAdmin(0, 0)).toBe(false);
	});
});

describe("getPermissionStatus", () => {
	it("grants everything for a default admin even with role value 0", () => {
		const status = getPermissionStatus(0, 1);
		expect(status.isAdmin).toBe(true);
		expect(status.canAccessAgents).toBe(true);
		expect(status.canAccessSettings).toBe(true);
		expect(status.canAccessReports).toBe(true);
		expect(status.canAccessSubAgency).toBe(true);
		expect(status.canAccessCommission).toBe(true);
		expect(status.canAccessPayments).toBe(true);
		expect(status.canAccessCredit).toBe(true);
		expect(status.canUseAgentFilter).toBe(true);
		expect(status.showCapAndBalance).toBe(true);
		// Admins are neither "credit only" nor "reports only".
		expect(status.showCreditOnly).toBe(false);
		expect(status.showReportsOnly).toBe(false);
	});

	it("returns all-false for an empty role value with no admin flag", () => {
		const status = getPermissionStatus(0, 0);
		expect(status.isAdmin).toBe(false);
		expect(status.canAccessAgents).toBe(false);
		expect(status.canAccessSettings).toBe(false);
		expect(status.canAccessReports).toBe(false);
		expect(status.canAccessSubAgency).toBe(false);
		expect(status.canAccessCommission).toBe(false);
		expect(status.canAccessPayments).toBe(false);
		expect(status.canAccessCredit).toBe(false);
		expect(status.canUseAgentFilter).toBe(false);
		expect(status.showCapAndBalance).toBe(false);
		expect(status.showCreditOnly).toBe(false);
		expect(status.showReportsOnly).toBe(false);
		expect(status.grantedPermissions).toEqual([]);
	});

	it("maps individual capability bits for a non-admin", () => {
		const value =
			AGENTS_LIST | SETTINGS | SUB_AGENCY | COMMISSION_STRUCTURE | PAYMENTS | AGENT_FILTER;
		const status = getPermissionStatus(value, 0);
		expect(status.isAdmin).toBe(false);
		expect(status.canAccessAgents).toBe(true);
		expect(status.canAccessSettings).toBe(true);
		expect(status.canAccessSubAgency).toBe(true);
		expect(status.canAccessCommission).toBe(true);
		expect(status.canAccessPayments).toBe(true);
		expect(status.canUseAgentFilter).toBe(true);
		expect(status.canAccessReports).toBe(false);
		expect(status.canAccessCredit).toBe(false);
	});

	it("flags showCreditOnly for credit access without reports", () => {
		const status = getPermissionStatus(CREDIT_ACCESS, 0);
		expect(status.showCreditOnly).toBe(true);
		expect(status.showReportsOnly).toBe(false);
		expect(status.showCapAndBalance).toBe(true);
	});

	it("flags showReportsOnly for reports without credit access", () => {
		const status = getPermissionStatus(REPORTS, 0);
		expect(status.showReportsOnly).toBe(true);
		expect(status.showCreditOnly).toBe(false);
		expect(status.showCapAndBalance).toBe(true);
	});

	it("shows neither credit-only nor reports-only when both are present", () => {
		const status = getPermissionStatus(CREDIT_ACCESS | REPORTS, 0);
		expect(status.showCreditOnly).toBe(false);
		expect(status.showReportsOnly).toBe(false);
		expect(status.showCapAndBalance).toBe(true);
	});

	it("echoes the role value and granted permissions", () => {
		const value = CREDIT_ACCESS | REPORTS;
		const status = getPermissionStatus(value, 0);
		expect(status.roleValue).toBe(value);
		expect(status.grantedPermissions).toEqual([CREDIT_ACCESS, REPORTS]);
	});
});

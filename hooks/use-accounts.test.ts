import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Template: testing business logic that depends on the API layer + a Zustand store.
 * We mock `callApi` (so no network) and the login store (so no real persisted state),
 * then assert on the data transformation the hook performs.
 */

// Mock the API layer. The factory returns a vi.fn we can program per test.
vi.mock("@/lib/callApi", () => ({
	callApi: vi.fn(),
}));

// Mock the Zustand vanilla store used inside the hook.
vi.mock("@/lib/stores/lib/use-login-store", () => ({
	default: {
		getState: () => ({
			partner_id: 42,
			partner_type: "agency",
			setUnifiedId: vi.fn(),
		}),
	},
}));

import { callApi } from "@/lib/callApi";
import {
	useGetAccounts,
	useGetAllAccountsUsers,
	splitUnifiedId,
} from "@/hooks/use-accounts";

const mockedCallApi = callApi as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
	mockedCallApi.mockReset();
});

describe("splitUnifiedId (pure)", () => {
	it("parses a partner unified id", () => {
		expect(splitUnifiedId("123pa456")).toEqual({
			typeId: "123",
			accountType: "partner",
			b2bpartnerId: "456",
		});
	});

	it("classifies corporate / affiliate / agency ids", () => {
		expect(splitUnifiedId("1co2").accountType).toBe("corporate");
		expect(splitUnifiedId("1af2").accountType).toBe("affiliate");
		expect(splitUnifiedId("1ag2").accountType).toBe("agency");
	});
});

describe("useGetAccounts", () => {
	it("returns transformed accounts with badges, unified_id and pagination", async () => {
		const rawAccount = {
			id: 7,
			account_type: "Partner",
			b2bpartner_id: 99,
			api_key: "true",
			wl_website: "true",
			sub_partners_count: 2,
			features_json: JSON.stringify([{ key: 141032918, value: 1 }]),
			pricing_json: JSON.stringify({ percent: 20, fallback: false }),
			commission_json: JSON.stringify({ base: "10", tiers: [{ start: 0, percent: 5 }] }),
		};

		// First call → count, second call → page of results.
		mockedCallApi
			.mockResolvedValueOnce({ count: 8 })
			.mockResolvedValueOnce({ results: [rawAccount] });

		const { accounts, totalPages } = await useGetAccounts(1);

		expect(totalPages).toBe(2); // ceil(8 / 5)
		expect(accounts).toHaveLength(1);
		const a = accounts[0];
		expect(a.account_config_type).toBe("API Account");
		expect(a.unified_id).toBe("7pa99");
		expect(a.badges).toContain("White-Label Website");
		expect(a.badges).toContain("Sub-accounts");
		expect(a.badges).toContain("Uses Credit");
		expect(a.commission_structure_base).toBe("10");
	});

	it("returns an empty list when the API responds ACCESS DENIED", async () => {
		mockedCallApi
			.mockResolvedValueOnce({ count: 0 })
			.mockResolvedValueOnce({ results: [{ message: "ACCESS DENIED" }] });

		const { accounts } = await useGetAccounts(1);
		expect(accounts).toEqual([]);
	});
});

describe("useGetAllAccountsUsers (normalization)", () => {
	// The users endpoint is fetched first, the count second.
	const mockUsersThenCount = (results: any[], count: number) => {
		mockedCallApi
			.mockResolvedValueOnce({ results })
			.mockResolvedValueOnce({ count });
	};

	it("parses the roles JSON string, dedupes b2baccounts by id, and computes pages", async () => {
		const rawUser = {
			emp_id: 348,
			person_id: 2779319,
			first_name: "Priya",
			is_defualt_admin: 0,
			status: 1,
			roles: JSON.stringify([
				{
					role_id: 63,
					emp_type: "agency_emp",
					role_name: "Agency Super Admin",
					b2baccounts: [
						{ id: 2454, name: "acc-1" },
						{ id: 2454, name: "acc-1" },
						{ id: 4956, name: "acc-2" },
					],
					emp_type_id: 320,
					emp_type_name: "acc-1",
				},
			]),
		};

		mockUsersThenCount([rawUser], 8);

		const { users, total } = await useGetAllAccountsUsers({}, 1);

		expect(total).toBe(2); // ceil(8 / 5)
		expect(users).toHaveLength(1);
		const u = users[0];
		expect(Array.isArray(u.roles)).toBe(true);
		expect(u.roles[0].role_name).toBe("Agency Super Admin");
		// duplicate id 2454 collapses to a single entry
		expect(u.b2baccounts).toEqual([
			{ id: 2454, name: "acc-1" },
			{ id: 4956, name: "acc-2" },
		]);
	});

	it("flattens b2baccounts across multiple roles, deduped by id", async () => {
		const rawUser = {
			person_id: 1,
			roles: JSON.stringify([
				{ role_id: 1, role_name: "A", b2baccounts: [{ id: 10, name: "x" }] },
				{
					role_id: 2,
					role_name: "B",
					b2baccounts: [
						{ id: 20, name: "y" },
						{ id: 10, name: "x" },
					],
				},
			]),
		};

		mockUsersThenCount([rawUser], 1);

		const { users } = await useGetAllAccountsUsers({}, 1);
		expect(users[0].b2baccounts).toEqual([
			{ id: 10, name: "x" },
			{ id: 20, name: "y" },
		]);
	});

	it("tolerates roles already being an array", async () => {
		const rawUser = {
			person_id: 2,
			roles: [
				{ role_id: 5, role_name: "C", b2baccounts: [{ id: 1, name: "a" }] },
			],
		};

		mockUsersThenCount([rawUser], 1);

		const { users } = await useGetAllAccountsUsers({}, 1);
		expect(users[0].roles[0].role_name).toBe("C");
		expect(users[0].b2baccounts).toEqual([{ id: 1, name: "a" }]);
	});

	it("falls back to empty roles/accounts on malformed roles JSON", async () => {
		mockUsersThenCount([{ person_id: 3, roles: "not json{" }], 1);

		const { users } = await useGetAllAccountsUsers({}, 1);
		expect(users[0].roles).toEqual([]);
		expect(users[0].b2baccounts).toEqual([]);
	});

	it("returns an empty list when the API responds ACCESS DENIED", async () => {
		mockUsersThenCount([{ message: "ACCESS DENIED" }], 0);

		const { users } = await useGetAllAccountsUsers({}, 1);
		expect(users).toEqual([]);
	});
});

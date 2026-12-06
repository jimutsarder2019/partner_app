import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/callApi", () => ({ callApi: vi.fn() }));

import { callApi } from "@/lib/callApi";
import { fetchAccountsByEmail } from "@/services/accountService";

const mockedCallApi = callApi as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
	mockedCallApi.mockReset();
});

describe("fetchAccountsByEmail", () => {
	it("transforms results into AccountOption[] and queries unauthenticated", async () => {
		mockedCallApi.mockResolvedValue({
			results: [
				{ account_id: 5, account_name: "Acme", account_type: "agency" },
				{ account_id: 6, account_name: "Beta", account_type: "partner" },
			],
		});

		const options = await fetchAccountsByEmail("a@b.com");

		expect(options).toEqual([
			{ id: 5, name: "Acme", displayName: "5 - Acme", account_type: "agency" },
			{ id: 6, name: "Beta", displayName: "6 - Beta", account_type: "partner" },
		]);

		const [payload, isSes] = mockedCallApi.mock.calls[0];
		expect(payload).toMatchObject({ sql: 139722951, email: "a@b.com", version: "1.1" });
		expect(isSes).toBe(false);
	});

	it("returns an empty array when there are no results", async () => {
		mockedCallApi.mockResolvedValue({ results: [] });
		expect(await fetchAccountsByEmail("a@b.com")).toEqual([]);
	});

	it("returns an empty array for a malformed response", async () => {
		mockedCallApi.mockResolvedValue({});
		expect(await fetchAccountsByEmail("a@b.com")).toEqual([]);
	});

	it("returns an empty array when the call rejects", async () => {
		mockedCallApi.mockRejectedValue(new Error("network"));
		expect(await fetchAccountsByEmail("a@b.com")).toEqual([]);
	});
});

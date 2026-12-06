import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/callApi", () => ({ callApi: vi.fn() }));

import { callApi } from "@/lib/callApi";
import { useGetRoles } from "@/hooks/use-get-roles";

const mockedCallApi = callApi as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
	mockedCallApi.mockReset();
});

describe("useGetRoles", () => {
	it("returns the results array", async () => {
		mockedCallApi.mockResolvedValue({ results: [{ id: 1 }, { id: 2 }] });
		expect(await useGetRoles()).toEqual([{ id: 1 }, { id: 2 }]);
	});

	it("returns [] when the single result is ACCESS DENIED", async () => {
		mockedCallApi.mockResolvedValue({ results: [{ message: "ACCESS DENIED" }] });
		expect(await useGetRoles()).toEqual([]);
	});

	it("returns [] when there are no results", async () => {
		mockedCallApi.mockResolvedValue({});
		expect(await useGetRoles()).toEqual([]);
	});
});

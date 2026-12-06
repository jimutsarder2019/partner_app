import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("@/lib/stores/lib/use-page-store", () => ({
	default: { getState: () => ({ stage: "dev" }) },
}));
vi.mock("@/shared/urls", () => ({
	apis: { dev: { maps: "https://maps.test" } },
}));

import useGetLocation from "@/hooks/use-get-location";

const fetchMock = () => fetch as unknown as ReturnType<typeof vi.fn>;

function mockFetchOnce(body: unknown) {
	fetchMock().mockResolvedValueOnce({ json: async () => body });
}

describe("useGetLocation", () => {
	beforeEach(() => {
		vi.stubGlobal("fetch", vi.fn());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("'place' returns autocomplete predictions from a single call", async () => {
		mockFetchOnce({ predictions: [{ place_id: "P1" }] });
		const result = await useGetLocation("coffee", "place");
		expect(result).toEqual({ predictions: [{ place_id: "P1" }] });
		expect(fetchMock()).toHaveBeenCalledTimes(1);
		expect(String(fetchMock().mock.calls[0][0])).toContain("/places/auto-comp?input_text=coffee");
	});

	it("'address' fetches place details directly", async () => {
		mockFetchOnce({ result: { name: "X" } });
		const result = await useGetLocation("PID", "address");
		expect(result).toEqual({ result: { name: "X" } });
		expect(fetchMock()).toHaveBeenCalledTimes(1);
		expect(String(fetchMock().mock.calls[0][0])).toContain("/places/id?google_place_id=PID");
	});

	it("'both' chains autocomplete then details using the first prediction", async () => {
		mockFetchOnce({ predictions: { predictions: [{ place_id: "P1" }] } });
		mockFetchOnce({ result: { name: "Y" } });

		const result = await useGetLocation("coffee", "both");

		expect(result).toEqual({ result: { name: "Y" } });
		expect(fetchMock()).toHaveBeenCalledTimes(2);
		expect(String(fetchMock().mock.calls[1][0])).toContain("google_place_id=P1");
	});
});

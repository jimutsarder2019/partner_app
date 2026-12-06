import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

/**
 * Currency conversion helpers used by the dashboard. Mocks the page store
 * (for `stage`) and the api url map, and stubs fetch for the rate lookups.
 */
vi.mock("@/lib/stores/lib/use-page-store", () => ({
	default: { getState: () => ({ stage: "dev" }) },
}));

vi.mock("@/shared/urls", () => ({
	apis: { dev: { curExchRates: "https://api.test/cur" } },
}));

import { convertToUsd, getUsdRateMap, formatAmount } from "@/lib/currency";

const fetchMock = () => fetch as unknown as ReturnType<typeof vi.fn>;

// Build a fetch response whose rate depends on the `from_cur` query param,
// so a single mock can serve multiple currencies.
function mockRatesByCurrency(rates: Record<string, number>) {
	fetchMock().mockImplementation(async (url: string) => {
		const from = new URL(url).searchParams.get("from_cur") ?? "";
		return { ok: true, json: async () => ({ exch_rates: [{ amount: rates[from] }] }) };
	});
}

describe("convertToUsd", () => {
	it("leaves a USD amount untouched", () => {
		expect(convertToUsd({ amount: 100, currency: "USD" }, {})).toBe(100);
	});

	it("treats currency case-insensitively (lowercase usd is not converted)", () => {
		expect(convertToUsd({ amount: 100, currency: "usd" }, { usd: 5 })).toBe(100);
	});

	it("returns the amount unchanged when currency is missing", () => {
		expect(convertToUsd({ amount: 42, currency: "" }, {})).toBe(42);
		expect(convertToUsd({ amount: 42, currency: null }, {})).toBe(42);
	});

	it("multiplies a non-USD amount by its rate", () => {
		expect(convertToUsd({ amount: 100, currency: "EUR" }, { EUR: 1.1 })).toBeCloseTo(110);
	});

	it("falls back to a rate of 1 when the currency is absent from the map", () => {
		expect(convertToUsd({ amount: 100, currency: "JPY" }, { EUR: 1.1 })).toBe(100);
	});
});

describe("formatAmount", () => {
	it("prefixes the currency and formats with two decimals", () => {
		expect(formatAmount("USD", 1234.5)).toBe("USD 1,234.50");
	});

	it("adds thousands separators", () => {
		expect(formatAmount("USD", 1234567.89)).toBe("USD 1,234,567.89");
	});

	it("accepts a numeric string value", () => {
		expect(formatAmount("USD", "100")).toBe("USD 100.00");
	});

	it("honours a non-USD currency label", () => {
		expect(formatAmount("EUR", 50)).toBe("EUR 50.00");
	});
});

describe("getUsdRateMap", () => {
	beforeEach(() => {
		vi.stubGlobal("fetch", vi.fn());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.clearAllMocks();
	});

	it("fetches one rate per unique non-USD currency and skips USD", async () => {
		mockRatesByCurrency({ EUR: 1.1, GBP: 1.25 });

		const rides = [
			{ currency: "EUR" },
			{ currency: "EUR" }, // duplicate -> only one fetch
			{ currency: "GBP" },
			{ currency: "USD" }, // skipped entirely
		];

		const rateMap = await getUsdRateMap(rides);

		expect(rateMap).toEqual({ EUR: 1.1, GBP: 1.25 });
		// EUR + GBP only: USD skipped, duplicate EUR deduped.
		expect(fetchMock()).toHaveBeenCalledTimes(2);
		const fetchedUrls = fetchMock().mock.calls.map((c: any[]) => String(c[0]));
		expect(fetchedUrls.some((u: string) => u.includes("from_cur=EUR&to_cur=USD"))).toBe(true);
		expect(fetchedUrls.some((u: string) => u.includes("from_cur=GBP&to_cur=USD"))).toBe(true);
		expect(fetchedUrls.some((u: string) => u.includes("from_cur=USD"))).toBe(false);
	});

	it("returns an empty map and makes no calls when all rides are USD", async () => {
		const rateMap = await getUsdRateMap([{ currency: "USD" }, { currency: "usd" }]);
		expect(rateMap).toEqual({});
		expect(fetchMock()).not.toHaveBeenCalled();
	});

	it("falls back to a rate of 1 when a rate lookup fails", async () => {
		fetchMock().mockRejectedValue(new Error("network down"));
		const rateMap = await getUsdRateMap([{ currency: "EUR" }]);
		expect(rateMap).toEqual({ EUR: 1 });
	});

	it("falls back to a rate of 1 when the response has no rate", async () => {
		fetchMock().mockResolvedValue({ ok: true, json: async () => ({ exch_rates: [] }) });
		const rateMap = await getUsdRateMap([{ currency: "EUR" }]);
		expect(rateMap).toEqual({ EUR: 1 });
	});
});

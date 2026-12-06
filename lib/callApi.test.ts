import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

/**
 * The generic fetch wrapper. Mocks the page store (for `stage`), stubs fetch,
 * and uses jsdom's real localStorage for the `ses` token.
 */
vi.mock("@/lib/stores/lib/use-page-store", () => ({
	default: { getState: () => ({ stage: "dev" }) },
}));

import { callApi } from "@/lib/callApi";

const fetchMock = () => fetch as unknown as ReturnType<typeof vi.fn>;

function mockFetchOnce(body: unknown, ok = true, status = 200) {
	fetchMock().mockResolvedValueOnce({ ok, status, json: async () => body });
}

describe("callApi", () => {
	beforeEach(() => {
		vi.stubGlobal("fetch", vi.fn());
		localStorage.clear();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("throws when ses is missing and the call requires auth", async () => {
		await expect(callApi({ a: 1 })).rejects.toThrow("Not authorized! ses missing");
		expect(fetchMock()).not.toHaveBeenCalled();
	});

	it("does not require ses when isSes is false", async () => {
		mockFetchOnce({ ok: true });
		await expect(callApi({ a: 1 }, false)).resolves.toEqual({ ok: true });
	});

	it("appends ses to the default url and posts JSON", async () => {
		localStorage.setItem("ses", "tok");
		mockFetchOnce({ data: 1 });

		const result = await callApi({ a: 1 });

		const [url, init] = fetchMock().mock.calls[0];
		expect(String(url).endsWith("?ses=tok")).toBe(true);
		expect(init.method).toBe("POST");
		expect(init.headers["Content-Type"]).toBe("application/json");
		expect(JSON.parse(init.body)).toEqual({ a: 1 });
		expect(result).toEqual({ data: 1 });
	});

	it("sends a null body when the payload is falsy", async () => {
		localStorage.setItem("ses", "tok");
		mockFetchOnce({});
		await callApi(false);
		const [, init] = fetchMock().mock.calls[0];
		expect(init.body).toBeNull();
	});

	it("uses the provided url and method verbatim", async () => {
		mockFetchOnce({});
		await callApi({ a: 1 }, false, "https://x.test/y", "PATCH");
		const [url, init] = fetchMock().mock.calls[0];
		expect(url).toBe("https://x.test/y");
		expect(init.method).toBe("PATCH");
	});

	it("throws the parsed error body on a non-ok response", async () => {
		localStorage.setItem("ses", "tok");
		mockFetchOnce({ errMsg: "boom" }, false, 400);
		await expect(callApi({ a: 1 })).rejects.toEqual({ errMsg: "boom" });
	});
});

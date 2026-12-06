import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

/**
 * ForgotPassword() returns { executeForgotRequest }. We control `stage` (to hit the
 * "not configured" branch) and the apis map, and stub fetch.
 */
const hoisted = vi.hoisted(() => ({ stage: "dev" }));

vi.mock("@/lib/stores/lib/use-page-store", () => ({
	default: { getState: () => ({ stage: hoisted.stage }) },
}));

vi.mock("@/shared/urls", () => ({
	apis: { dev: { forgotPasswordApi: "https://test.local/forgot" } },
}));

import ForgotPassword from "@/services/forgotPassword";

const fetchMock = () => fetch as unknown as ReturnType<typeof vi.fn>;

function mockFetchOnce(body: unknown, ok = true, status = 200) {
	fetchMock().mockResolvedValueOnce({ ok, status, json: async () => body });
}

describe("ForgotPassword.executeForgotRequest", () => {
	beforeEach(() => {
		hoisted.stage = "dev";
		vi.stubGlobal("fetch", vi.fn());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("returns success with the parsed body on an ok response", async () => {
		mockFetchOnce({ sent: true });
		const { executeForgotRequest } = ForgotPassword();
		const result = await executeForgotRequest({ email: "a@b.com" });
		expect(result).toEqual({ success: true, data: { sent: true } });
		const [url, init] = fetchMock().mock.calls[0];
		expect(url).toBe("https://test.local/forgot");
		expect(JSON.parse(init.body)).toEqual({ email: "a@b.com" });
	});

	it("returns failure with the server error message on a non-ok response", async () => {
		mockFetchOnce({ errMsg: "no such email" }, false, 404);
		const { executeForgotRequest } = ForgotPassword();
		const result = await executeForgotRequest({ email: "a@b.com" });
		expect(result).toEqual({ success: false, data: "no such email" });
	});

	it("returns failure when the API URL is not configured for the stage", async () => {
		hoisted.stage = "unknown";
		const { executeForgotRequest } = ForgotPassword();
		const result = await executeForgotRequest({ email: "a@b.com" });
		expect(result).toEqual({ success: false, data: "API URL is not configured" });
		expect(fetchMock()).not.toHaveBeenCalled();
	});
});

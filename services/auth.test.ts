import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { resetPassword } from "@/services/auth";

/**
 * resetPassword maps partnerType -> reset endpoint env var, posts the new password,
 * and swallows every failure into `[]` (only success returns 1). The reset-password
 * env vars are seeded in vitest.setup.ts.
 */
const fetchMock = () => fetch as unknown as ReturnType<typeof vi.fn>;

function mockFetchOnce(body: unknown, ok = true, status = 200) {
	fetchMock().mockResolvedValueOnce({ ok, status, json: async () => body });
}

describe("resetPassword", () => {
	beforeEach(() => {
		vi.stubGlobal("fetch", vi.fn());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("posts the new password with the reset token and returns 1 on success", async () => {
		mockFetchOnce({});

		const result = await resetPassword("a@b.com", "newpass", "tok123", "agency");

		expect(result).toBe(1);
		const [url, init] = fetchMock().mock.calls[0];
		expect(url).toBe(`${process.env.NEXT_PUBLIC_AGENCY_RESET_PASSWORD_API}?resetToken=tok123`);
		expect(init.method).toBe("POST");
		expect(JSON.parse(init.body)).toEqual({ newPassword: "newpass" });
	});

	it("routes to the partner-type-specific endpoint", async () => {
		mockFetchOnce({});
		await resetPassword("a@b.com", "p", "t", "affiliate");
		const [url] = fetchMock().mock.calls[0];
		expect(url).toBe(`${process.env.NEXT_PUBLIC_AFFILIATE_RESET_PASSWORD_API}?resetToken=t`);
	});

	it("returns [] for an unknown partner type without calling fetch", async () => {
		const result = await resetPassword("a@b.com", "p", "t", "nope");
		expect(result).toEqual([]);
		expect(fetchMock()).not.toHaveBeenCalled();
	});

	it("returns [] when the server responds non-ok", async () => {
		mockFetchOnce({ message: "expired token" }, false, 400);
		const result = await resetPassword("a@b.com", "p", "t", "partner");
		expect(result).toEqual([]);
	});
});

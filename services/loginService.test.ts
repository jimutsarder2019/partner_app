import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { loginApi } from "@/services/loginService";

/**
 * Template: testing a service that calls `fetch`.
 * We stub the global fetch so no real network request is made, then assert on
 * (a) how the request was built and (b) how responses/errors are handled.
 */
describe("loginApi", () => {
	beforeEach(() => {
		vi.stubGlobal("fetch", vi.fn());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	function mockFetchOnce(body: unknown, ok = true, status = 200) {
		(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
			ok,
			status,
			json: async () => body,
		});
	}

	it("posts credentials to the login endpoint and returns the parsed body", async () => {
		mockFetchOnce({ token: "abc", id: 1 });

		const result = await loginApi({ email: "a@b.com", password: "secret" });

		expect(fetch).toHaveBeenCalledTimes(1);
		const [url, init] = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
		expect(url).toBe(process.env.NEXT_PUBLIC_LOGIN_API);
		expect(init.method).toBe("POST");
		expect(init.headers["Content-Type"]).toBe("application/json");
		expect(JSON.parse(init.body)).toEqual({ email: "a@b.com", password: "secret" });
		expect(result).toEqual({ token: "abc", id: 1 });
	});

	it("throws the server-provided message on a non-ok response", async () => {
		mockFetchOnce({ message: "Invalid credentials" }, false, 401);

		await expect(loginApi({ email: "a@b.com", password: "wrong" })).rejects.toThrow(
			"Invalid credentials",
		);
	});

	it("falls back to a generic message when the error body has none", async () => {
		(fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
			ok: false,
			status: 500,
			json: async () => {
				throw new Error("not json");
			},
		});

		await expect(loginApi({ email: "a@b.com", password: "x" })).rejects.toThrow("Login failed");
	});
});

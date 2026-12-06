import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Server actions that read/write the NEXT_LOCALE cookie. We back next/headers'
 * cookies() with an in-memory map.
 */
const cookieStore = vi.hoisted(() => ({ map: new Map<string, string>() }));

vi.mock("next/headers", () => ({
	cookies: async () => ({
		get: (name: string) =>
			cookieStore.map.has(name) ? { value: cookieStore.map.get(name) } : undefined,
		set: (name: string, value: string) => cookieStore.map.set(name, value),
	}),
}));

import { getUserLocale, setUserLocale } from "@/services/locale";

beforeEach(() => {
	cookieStore.map.clear();
});

describe("locale cookie service", () => {
	it("falls back to the default locale when no cookie is set", async () => {
		expect(await getUserLocale()).toBe("en");
	});

	it("round-trips a locale through the cookie", async () => {
		await setUserLocale("fr");
		expect(cookieStore.map.get("NEXT_LOCALE")).toBe("fr");
		expect(await getUserLocale()).toBe("fr");
	});
});

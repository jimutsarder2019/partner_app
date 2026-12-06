import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";

/**
 * useIsLogin reads `auth_user` from localStorage on mount and redirects via
 * next/navigation. We mock the router/pathname and use jsdom localStorage.
 */
const nav = vi.hoisted(() => ({ path: "/dashboard", push: vi.fn() }));

vi.mock("next/navigation", () => ({
	useRouter: () => ({ push: nav.push }),
	usePathname: () => nav.path,
}));

import { useIsLogin } from "@/hooks/use-is-login";

beforeEach(() => {
	nav.push.mockReset();
	nav.path = "/dashboard";
	localStorage.clear();
});

describe("useIsLogin", () => {
	it("redirects an unauthenticated user on a protected route to /signin", () => {
		nav.path = "/dashboard";
		renderHook(() => useIsLogin());
		expect(nav.push).toHaveBeenCalledWith("/signin");
	});

	it("redirects an authenticated user away from an auth page to /dashboard", () => {
		localStorage.setItem("auth_user", JSON.stringify({ id: 1 }));
		nav.path = "/signin";
		renderHook(() => useIsLogin());
		expect(nav.push).toHaveBeenCalledWith("/dashboard");
	});

	it("marks the session logged in on a protected route when authenticated", () => {
		localStorage.setItem("auth_user", JSON.stringify({ id: 1 }));
		nav.path = "/dashboard";
		const { result } = renderHook(() => useIsLogin());
		expect(result.current).toBe(true);
		expect(nav.push).not.toHaveBeenCalled();
	});
});

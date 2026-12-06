import { expect, type Page } from "@playwright/test";

/**
 * Minimal authenticated session the app needs in localStorage.
 *
 * AuthContext (contexts/AuthContext.tsx) treats a user as logged in purely from
 * `auth_user` in localStorage on mount, and `ses` gates the permissions fetch.
 * Seeding these lets authenticated specs skip the real network login.
 */
export const TEST_USER = {
	id: 1001,
	name: "E2E Test Fleet",
	email: "e2e@example.com",
	empEmail: "",
	avatar: "E",
};

/**
 * Seed localStorage so the next navigation starts authenticated.
 * Call BEFORE navigating to a protected route.
 */
export async function seedAuthenticatedSession(page: Page, baseURL: string) {
	// localStorage is per-origin, so we must be on the origin before writing it.
	await page.goto(baseURL);
	await page.evaluate((user) => {
		localStorage.setItem("auth_user", JSON.stringify(user));
		localStorage.setItem("ses", "e2e-test-session-token");
		// Zustand persisted stores — keep shapes aligned with lib/stores/lib/*.
		localStorage.setItem(
			"login-storage",
			JSON.stringify({
				state: {
					id: user.id,
					email: user.email,
					name: user.name,
					partner_id: user.id,
					partner_type: "agency",
					session_id: "e2e-test-session-token",
				},
				version: 0,
			}),
		);
		localStorage.setItem(
			"page-storage",
			JSON.stringify({ state: { stage: "dev", selectedAccount: null }, version: 0 }),
		);
	}, TEST_USER);
}

/**
 * Stub every cross-origin (backend) request with empty JSON so smoke tests render
 * the page shell without hanging on real APIs or leaking requests to dev backends.
 * Same-origin (Next.js assets / pages) requests pass through untouched.
 */
export async function blockExternalApis(page: Page, baseURL: string) {
	const appOrigin = new URL(baseURL).origin;
	await page.route("**/*", async (route) => {
		const url = route.request().url();
		if (url.startsWith(appOrigin)) {
			await route.continue();
			return;
		}
		await route.fulfill({
			status: 200,
			contentType: "application/json",
			body: JSON.stringify({ results: [], count: 0 }),
		});
	});
}

/**
 * Smoke assertion for a protected route: the authenticated user lands on the page
 * (is NOT bounced to /signin) and the app shell (sidebar nav) has rendered.
 * `path` is the route, e.g. "/accounts".
 */
export async function expectProtectedRouteLoads(page: Page, path: string) {
	await page.goto(path);
	await expect(page).toHaveURL(new RegExp(`${path.replace("/", "\\/")}(\\?|$|\\/)`));
	// The sidebar links by href, independent of the active translation/locale.
	await expect(page.locator('a[href="/dashboard"]').first()).toBeVisible({ timeout: 15_000 });
}

import { test, expect } from "@playwright/test";
import { seedAuthenticatedSession, blockExternalApis } from "./utils/auth";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

/**
 * Auth flow e2e. These specs run UNAUTHENTICATED, so we override the project's
 * seeded storageState with an empty one.
 */
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("sign in", () => {
	test.beforeEach(async ({ page }) => {
		// Keep the page off the real backends.
		await blockExternalApis(page, baseURL);
	});

	test("renders the sign-in form", async ({ page }) => {
		await page.goto("/signin");

		await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
		await expect(page.locator("#email")).toBeVisible();
		await expect(page.locator("#password")).toBeVisible();
	});

	test("keeps submit disabled until an account is resolved for the email", async ({ page }) => {
		// AuthForm enables submit only after fetchAccountsByEmail resolves a single
		// account (see components/organisms/AuthForm.tsx). With no account resolved,
		// the submit button stays disabled — a client-side guard we can assert on.
		await page.goto("/signin");

		await page.locator("#email").fill("nobody@example.com");
		await page.locator("#password").fill("whatever");

		const submit = page.getByRole("button", { name: "Sign In" });
		await expect(submit).toBeDisabled();
	});

	test("redirects an already-authenticated user away from /signin", async ({ page }) => {
		await seedAuthenticatedSession(page, baseURL);
		await page.goto("/signin");
		await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
	});
});

/**
 * TEMPLATE — full network-backed happy path. Enable once your test environment
 * pins known API hosts so they can be intercepted reliably. The flow:
 *   1. Mock services/accountService.ts → fetchAccountsByEmail to return ONE account
 *      (this is what flips the submit button enabled and sets selectedAccount).
 *   2. Mock services/loginService.ts → loginApi to return `{ ses, access: {...} }`
 *      matching the shape contexts/AuthContext.tsx#login reads.
 *   3. Fill email + password, click "Sign In", assert redirect to /dashboard.
 *
 * test("signs in successfully", async ({ page }) => {
 *   await page.route("**\/<accounts-by-email-host>/**", (r) =>
 *     r.fulfill({ json: [{ id: 1, account_type: "agency", fleet_name: "Test" }] }));
 *   await page.route("**\/<login-host>/**", (r) =>
 *     r.fulfill({ json: { ses: "tok", access: { accounts: [{ partner_id: 1, fleet_name: "Test", type: "agency" }], login: { email: "a@b.com", name: "A" } } } }));
 *   await page.goto("/signin");
 *   await page.locator("#email").fill("a@b.com");
 *   await page.locator("#password").fill("secret");
 *   await page.getByRole("button", { name: "Sign In" }).click();
 *   await expect(page).toHaveURL(/\/dashboard/);
 * });
 */

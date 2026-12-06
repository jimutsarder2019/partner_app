import { test, expect } from "@playwright/test";
import { blockExternalApis } from "./utils/auth";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

/**
 * Public auth pages other than sign-in. These run UNAUTHENTICATED, so override the
 * project's seeded storageState with an empty one.
 */
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("public auth pages", () => {
	test.beforeEach(async ({ page }) => {
		await blockExternalApis(page, baseURL);
	});

	test("renders the sign-up form", async ({ page }) => {
		await page.goto("/signup");
		await expect(page).toHaveURL(/\/signup/);
		// AuthForm (type="signup") renders the same email/password controls as sign-in.
		await expect(page.locator("#email")).toBeVisible();
		await expect(page.locator("#password")).toBeVisible();
	});

	test("renders the reset-password form", async ({ page }) => {
		await page.goto("/reset-password");
		await expect(page).toHaveURL(/\/reset-password/);
		await expect(page.getByRole("heading", { name: "Reset Password" })).toBeVisible();
	});
});

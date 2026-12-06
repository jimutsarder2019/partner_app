import { test, expect } from "@playwright/test";
import { blockExternalApis, expectProtectedRouteLoads } from "./utils/auth";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

// Authenticated smoke test for the change-password screen.
test.describe("change password", () => {
	test.beforeEach(async ({ page }) => {
		await blockExternalApis(page, baseURL);
	});

	test("loads the change-password form for an authenticated user", async ({ page }) => {
		await expectProtectedRouteLoads(page, "/change-password");
		// The three password fields (current / new / confirm) use stable placeholders.
		// Use exact matching: "Enter your new password" is a substring of "Re-enter your new password".
		await expect(page.getByPlaceholder("Enter your current password", { exact: true })).toBeVisible();
		await expect(page.getByPlaceholder("Enter your new password", { exact: true })).toBeVisible();
		await expect(page.getByPlaceholder("Re-enter your new password", { exact: true })).toBeVisible();
	});
});

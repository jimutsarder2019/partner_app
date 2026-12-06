import { test, expect } from "@playwright/test";
import { blockExternalApis, expectProtectedRouteLoads } from "./utils/auth";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

// Authenticated smoke test for the settings screen (uses the seeded storageState).
test.describe("settings", () => {
	test.beforeEach(async ({ page }) => {
		await blockExternalApis(page, baseURL);
	});

	test("loads the settings page for an authenticated user", async ({ page }) => {
		await expectProtectedRouteLoads(page, "/settings");
		await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();
	});
});

import { test, expect } from "@playwright/test";
import { blockExternalApis, expectProtectedRouteLoads } from "./utils/auth";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

/**
 * The account-detail page reads `selectedAccount` from the persisted page-storage
 * (set when navigating from the accounts list). We seed it directly to exercise both
 * the populated detail view and the not-found fallback.
 */
test.describe("account detail", () => {
	test.beforeEach(async ({ page }) => {
		await blockExternalApis(page, baseURL);
	});

	test("shows the not-found fallback when no account is selected", async ({ page }) => {
		// Default seeded page-storage has selectedAccount: null — the dynamic route still
		// renders the app shell rather than crashing.
		await expectProtectedRouteLoads(page, "/accounts/123");
	});

	test("renders the detail header for the selected account", async ({ page }) => {
		await page.goto(baseURL);
		await page.evaluate(() => {
			localStorage.setItem(
				"page-storage",
				JSON.stringify({
					state: {
						stage: "dev",
						selectedAccount: {
							unified_id: "7pa99",
							name: "Acme Test",
							account_config_type: "API Account",
						},
					},
					version: 0,
				}),
			);
		});

		await page.goto("/accounts/7pa99");
		await expect(page.getByText("7pa99 - Acme Test")).toBeVisible({ timeout: 15_000 });
	});
});

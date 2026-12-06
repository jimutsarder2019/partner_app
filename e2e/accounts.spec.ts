import { test } from "@playwright/test";
import { blockExternalApis, expectProtectedRouteLoads } from "./utils/auth";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

// Authenticated smoke test (uses the seeded storageState from auth.setup.ts).
// Starter coverage — expand with create-note / credit-line / account-details tabs.
test.describe("accounts", () => {
	test.beforeEach(async ({ page }) => {
		await blockExternalApis(page, baseURL);
	});

	test("loads the accounts page for an authenticated user", async ({ page }) => {
		await expectProtectedRouteLoads(page, "/accounts");
	});
});

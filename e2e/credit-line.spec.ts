import { test } from "@playwright/test";
import { blockExternalApis, expectProtectedRouteLoads } from "./utils/auth";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

// Authenticated smoke test for the credit-line log screen. Asserts the route renders
// under auth (it previously crashed during SSR via `if (!useIsLogin()) return;`).
test.describe("credit line", () => {
	test.beforeEach(async ({ page }) => {
		await blockExternalApis(page, baseURL);
	});

	test("loads the credit-line page for an authenticated user", async ({ page }) => {
		await expectProtectedRouteLoads(page, "/credit-line");
	});
});

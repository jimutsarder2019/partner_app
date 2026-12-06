import { test } from "@playwright/test";
import { blockExternalApis, expectProtectedRouteLoads } from "./utils/auth";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

// Authenticated smoke tests for dashboard / reporting screens.
// Starter coverage — expand with stat assertions, commission, and report export.
test.describe("dashboard & reports", () => {
	test.beforeEach(async ({ page }) => {
		await blockExternalApis(page, baseURL);
	});

	test("loads the dashboard", async ({ page }) => {
		await expectProtectedRouteLoads(page, "/dashboard");
	});

	test("loads the commission page", async ({ page }) => {
		await expectProtectedRouteLoads(page, "/commission");
	});

	test("loads the report page", async ({ page }) => {
		await expectProtectedRouteLoads(page, "/report");
	});
});

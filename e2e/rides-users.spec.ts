import { test } from "@playwright/test";
import { blockExternalApis, expectProtectedRouteLoads } from "./utils/auth";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

// Authenticated smoke tests for the data-table screens.
// Starter coverage — expand with filtering, pagination, and row interactions.
test.describe("rides & users", () => {
	test.beforeEach(async ({ page }) => {
		await blockExternalApis(page, baseURL);
	});

	test("loads the rides page", async ({ page }) => {
		await expectProtectedRouteLoads(page, "/rides");
	});

	test("loads the users page", async ({ page }) => {
		await expectProtectedRouteLoads(page, "/users");
	});
});

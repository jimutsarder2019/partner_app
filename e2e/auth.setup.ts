import { test as setup, expect } from "@playwright/test";
import { STORAGE_STATE } from "../playwright.config";
import { seedAuthenticatedSession, blockExternalApis } from "./utils/auth";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

/**
 * Runs once before the authenticated specs. Seeds a logged-in session and saves
 * it to STORAGE_STATE, so each spec starts authenticated without re-logging-in.
 */
setup("authenticate", async ({ page }) => {
	await blockExternalApis(page, baseURL);
	await seedAuthenticatedSession(page, baseURL);

	// A seeded user on an auth page should be redirected into the app.
	await page.goto("/signin");
	await page.waitForURL("**/dashboard", { timeout: 15_000 });
	await expect(page).toHaveURL(/\/dashboard/);

	await page.context().storageState({ path: STORAGE_STATE });
});

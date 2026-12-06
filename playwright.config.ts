import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

// Path where the authenticated storage state (localStorage) is saved by auth.setup.ts
// and reused by the authenticated specs.
export const STORAGE_STATE = "e2e/.auth/user.json";

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: process.env.CI
		? [["html", { open: "never" }], ["junit", { outputFile: "reports/e2e-junit.xml" }], ["list"]]
		: [["html", { open: "never" }], ["list"]],
	use: {
		baseURL,
		trace: "on-first-retry",
		screenshot: "only-on-failure",
	},
	projects: [
		// 1. Seeds an authenticated session and writes STORAGE_STATE.
		{ name: "setup", testMatch: /.*\.setup\.ts/ },

		// 2. Authenticated specs reuse the seeded session.
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"], storageState: STORAGE_STATE },
			dependencies: ["setup"],
			testIgnore: /.*\.setup\.ts/,
		},
	],
	// Build + start the production server for the test run. Locally, reuse a server
	// you already have running (`pnpm dev`/`pnpm start`) to skip the slow build.
	webServer: {
		command: "pnpm build && pnpm start",
		url: baseURL,
		reuseExistingServer: !process.env.CI,
		timeout: 180_000,
	},
});

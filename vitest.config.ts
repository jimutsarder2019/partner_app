import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// Unit / integration test config. E2E (Playwright) lives in playwright.config.ts.
export default defineConfig({
	plugins: [react()],
	// Mirror the "@/*" -> "./*" mapping from tsconfig.json so imports resolve in tests.
	resolve: {
		alias: {
			"@": fileURLToPath(new URL(".", import.meta.url)),
		},
	},
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./vitest.setup.ts"],
		// Only pick up co-located unit/component tests. Playwright specs live in e2e/.
		include: ["**/*.{test,spec}.{ts,tsx}"],
		exclude: [
			"node_modules/**",
			".next/**",
			"e2e/**",
			"playwright-report/**",
			"test-results/**",
		],
		coverage: {
			provider: "v8",
			reporter: ["text", "html", "cobertura"],
			reportsDirectory: "coverage",
			// Measure coverage against source we actually test, not generated/vendor code.
			include: [
				"services/**",
				"hooks/**",
				"lib/**",
				"shared/**",
				"contexts/**",
				"components/**",
			],
			exclude: [
				"**/*.d.ts",
				"**/*.config.*",
				"**/*.test.*",
				"**/*.spec.*",
				"components/ui/**", // generated shadcn/radix primitives
				".next/**",
				"node_modules/**",
			],
			// Coverage ratchet: floors are set just below the currently-achieved numbers
			// and only ever go up. Per-directory floors guard the well-tested, higher-risk
			// layers (services/hooks/lib); the UI layers (contexts/shared/components) are
			// still being backfilled and ride the global floor for now. New code is also
			// gated by the patch-coverage CI job (.gitlab-ci.yml), which fails an MR when
			// changed lines aren't covered — that, not the global %, is the real gate.
			thresholds: {
				// Global floor — never lower; raise as overall coverage climbs.
				lines: 13,
				functions: 10,
				branches: 10,
				statements: 13,
				// Higher-risk, well-tested layers held to their own floors.
				"services/**": { lines: 90, branches: 70, functions: 75, statements: 90 },
				"hooks/**": { lines: 78, branches: 55, functions: 65, statements: 75 },
				"lib/**": { lines: 88, branches: 75, functions: 80, statements: 88 },
			},
		},
	},
});

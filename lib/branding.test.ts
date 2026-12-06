import { describe, it, expect } from "vitest";
import { BRANDS, getBrandForHost, getBrandCssVarsCss } from "@/lib/branding";

/**
 * Pure host->brand resolution and CSS-var generation. No mocks; env-derived
 * fields (logoUrl/developerPortalUrl) are not asserted since they vary by env.
 */

describe("getBrandForHost", () => {
	it("falls back to the default brand for null/undefined/empty host", () => {
		expect(getBrandForHost(null)).toBe(BRANDS.default);
		expect(getBrandForHost(undefined)).toBe(BRANDS.default);
		expect(getBrandForHost("")).toBe(BRANDS.default);
	});

	it("falls back to the default brand for an unknown host", () => {
		expect(getBrandForHost("unknown.example.com")).toBe(BRANDS.default);
	});

	it("resolves a known host", () => {
		expect(getBrandForHost("business.hoppa.com")).toBe(BRANDS["business.hoppa.com"]);
		expect(getBrandForHost("localhost")).toBe(BRANDS.localhost);
		expect(getBrandForHost("localhost2")).toBe(BRANDS.localhost2);
	});

	it("strips the port before lookup", () => {
		expect(getBrandForHost("localhost:3000")).toBe(BRANDS.localhost);
	});

	it("lowercases the host before lookup", () => {
		expect(getBrandForHost("Business.Hoppa.Com")).toBe(BRANDS["business.hoppa.com"]);
	});
});

describe("getBrandCssVarsCss", () => {
	it("wraps the variables in a :root block", () => {
		const css = getBrandCssVarsCss(BRANDS.default);
		expect(css.startsWith(":root{")).toBe(true);
		expect(css.endsWith("}")).toBe(true);
	});

	it("emits the mantine color ramp from the tuple", () => {
		const css = getBrandCssVarsCss(BRANDS.default);
		const [c0, , , , , c5, c6] = BRANDS.default.mantineColors;
		expect(css).toContain(`--mantine-color-orange-0:${c0};`);
		expect(css).toContain(`--mantine-color-orange-5:${c5};`);
		expect(css).toContain(`--mantine-color-orange-filled:${c6};`);
		expect(css).toContain(`--color-orange-950:${BRANDS.default.mantineColors[9]};`);
	});

	it("emits brand primary/secondary from the config, not the tuple", () => {
		const css = getBrandCssVarsCss(BRANDS["business.hoppa.com"]);
		expect(css).toContain(`--brand-primary:${BRANDS["business.hoppa.com"].primaryColor};`);
		expect(css).toContain(`--brand-secondary:${BRANDS["business.hoppa.com"].secondaryColor};`);
	});

	it("uses color-mix for the light/outline-hover variants", () => {
		const css = getBrandCssVarsCss(BRANDS.default);
		const c5 = BRANDS.default.mantineColors[5];
		expect(css).toContain(`--mantine-color-orange-light:color-mix(in srgb, ${c5} 10%, transparent);`);
	});
});

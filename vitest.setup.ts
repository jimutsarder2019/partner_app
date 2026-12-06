import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// Unmount React trees and clear mocks between tests so state never leaks across cases.
afterEach(() => {
	cleanup();
	vi.clearAllMocks();
});

// --- jsdom gaps that Mantine / Radix / next-intl rely on -------------------

// matchMedia is used by Mantine's color-scheme + responsive hooks.
if (!window.matchMedia) {
	Object.defineProperty(window, "matchMedia", {
		writable: true,
		value: (query: string) => ({
			matches: false,
			media: query,
			onchange: null,
			addListener: vi.fn(),
			removeListener: vi.fn(),
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			dispatchEvent: vi.fn(),
		}),
	});
}

// ResizeObserver / IntersectionObserver are referenced by several Radix/Mantine widgets.
class MockObserver {
	observe = vi.fn();
	unobserve = vi.fn();
	disconnect = vi.fn();
}
// @ts-expect-error - test stub
window.ResizeObserver ||= MockObserver;
// @ts-expect-error - test stub
window.IntersectionObserver ||= MockObserver;

// scrollIntoView is called by some focus-management code paths.
window.HTMLElement.prototype.scrollIntoView ||= vi.fn();

// --- Default test environment variables ------------------------------------
// Keep these obviously-fake so a real network call in a unit test is easy to spot.
// Always mock fetch / page.route in tests; never hit these.
process.env.NEXT_PUBLIC_LOGIN_API ||= "https://test.local/login";
process.env.NEXT_PUBLIC_AGENCY_RESET_PASSWORD_API ||= "https://test.local/agency/reset";
process.env.NEXT_PUBLIC_PARTNER_RESET_PASSWORD_API ||= "https://test.local/partner/reset";
process.env.NEXT_PUBLIC_AFFILIATE_RESET_PASSWORD_API ||= "https://test.local/affiliate/reset";
process.env.NEXT_PUBLIC_CORPORATE_RESET_PASSWORD_API ||= "https://test.local/corporate/reset";

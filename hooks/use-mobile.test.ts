import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useIsMobile } from "@/hooks/use-mobile";

/**
 * useIsMobile subscribes to a (max-width: 768px) media query. We install a
 * controllable matchMedia whose `matches` we can flip and whose listeners we fire.
 */
let listeners: Array<() => void>;
let currentMatches: boolean;
const originalMatchMedia = window.matchMedia;

function installMatchMedia(initial: boolean) {
	currentMatches = initial;
	listeners = [];
	window.matchMedia = vi.fn().mockImplementation((query: string) => ({
		get matches() {
			return currentMatches;
		},
		media: query,
		addEventListener: (_: string, cb: () => void) => listeners.push(cb),
		removeEventListener: (_: string, cb: () => void) => {
			listeners = listeners.filter((l) => l !== cb);
		},
	}));
}

beforeEach(() => {
	installMatchMedia(false);
});

afterEach(() => {
	window.matchMedia = originalMatchMedia;
});

describe("useIsMobile", () => {
	it("reflects the initial match state after mount", () => {
		installMatchMedia(true);
		const { result } = renderHook(() => useIsMobile());
		expect(result.current).toBe(true);
	});

	it("is false when the viewport is wide", () => {
		installMatchMedia(false);
		const { result } = renderHook(() => useIsMobile());
		expect(result.current).toBe(false);
	});

	it("updates when the media query changes", () => {
		installMatchMedia(false);
		const { result } = renderHook(() => useIsMobile());
		expect(result.current).toBe(false);

		act(() => {
			currentMatches = true;
			listeners.forEach((l) => l());
		});
		expect(result.current).toBe(true);
	});

	it("removes its listener on unmount", () => {
		const { unmount } = renderHook(() => useIsMobile());
		expect(listeners.length).toBe(1);
		unmount();
		expect(listeners.length).toBe(0);
	});
});

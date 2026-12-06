import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { reducer, useToast } from "@/hooks/use-toast";

/**
 * The toast store is a small reducer + a module-global dispatcher. DISMISS schedules
 * a (very long) removal timeout, so we use fake timers to avoid leaking handles.
 */
const t = (id: string, extra = {}) => ({ id, open: true, ...extra }) as never;

describe("reducer", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("ADD_TOAST keeps only the most recent toast (limit 1)", () => {
		let state = reducer({ toasts: [] }, { type: "ADD_TOAST", toast: t("1") });
		state = reducer(state, { type: "ADD_TOAST", toast: t("2") });
		expect(state.toasts).toHaveLength(1);
		expect(state.toasts[0].id).toBe("2");
	});

	it("UPDATE_TOAST merges fields by id", () => {
		const start = { toasts: [t("1", { title: "a" })] };
		const next = reducer(start, { type: "UPDATE_TOAST", toast: { id: "1", title: "b" } as never });
		expect(next.toasts[0].title).toBe("b");
	});

	it("DISMISS_TOAST closes the matching toast", () => {
		const start = { toasts: [t("1"), t("2")] };
		const next = reducer(start, { type: "DISMISS_TOAST", toastId: "1" });
		expect(next.toasts.find((x) => x.id === "1")?.open).toBe(false);
		expect(next.toasts.find((x) => x.id === "2")?.open).toBe(true);
	});

	it("DISMISS_TOAST with no id closes all toasts", () => {
		const start = { toasts: [t("1"), t("2")] };
		const next = reducer(start, { type: "DISMISS_TOAST" });
		expect(next.toasts.every((x) => x.open === false)).toBe(true);
	});

	it("REMOVE_TOAST removes by id, or clears all when id is undefined", () => {
		const start = { toasts: [t("1"), t("2")] };
		expect(reducer(start, { type: "REMOVE_TOAST", toastId: "1" }).toasts).toHaveLength(1);
		expect(reducer(start, { type: "REMOVE_TOAST", toastId: undefined }).toasts).toHaveLength(0);
	});
});

describe("useToast", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("adds a toast through the toast() action", () => {
		const { result } = renderHook(() => useToast());
		act(() => {
			result.current.toast({ title: "Saved" });
		});
		expect(result.current.toasts[0]?.title).toBe("Saved");
		expect(result.current.toasts[0]?.open).toBe(true);
	});
});

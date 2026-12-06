import { describe, it, expect } from "vitest";
import { cn } from "@/lib/utils";

// Template: testing a pure utility. No mocks, no DOM — just inputs → outputs.
describe("cn", () => {
	it("merges class names", () => {
		expect(cn("a", "b")).toBe("a b");
	});

	it("drops falsy values", () => {
		expect(cn("a", false, undefined, null, "b")).toBe("a b");
	});

	it("dedupes conflicting tailwind classes (last wins)", () => {
		expect(cn("p-2", "p-4")).toBe("p-4");
	});

	it("supports conditional object syntax", () => {
		expect(cn("base", { active: true, hidden: false })).toBe("base active");
	});
});

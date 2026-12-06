import { describe, it, expect } from "vitest";
import { hasComplaint } from "@/lib/complaints";

/**
 * The dashboard's `complaint` field is a stringified JSON array of complaints
 * per ride. `hasComplaint` decides whether a ride counts as complained.
 */
describe("hasComplaint", () => {
	it("returns false for null/undefined", () => {
		expect(hasComplaint(null)).toBe(false);
		expect(hasComplaint(undefined)).toBe(false);
	});

	it("returns false for a stringified empty array", () => {
		expect(hasComplaint("[]")).toBe(false);
	});

	it("returns true for a stringified array with one or more complaints", () => {
		expect(hasComplaint('[{"id":1}]')).toBe(true);
		expect(hasComplaint('[{"id":1},{"id":2}]')).toBe(true);
	});

	it("handles an already-parsed array", () => {
		expect(hasComplaint([])).toBe(false);
		expect(hasComplaint([{ id: 1 }])).toBe(true);
	});

	it("treats a single (non-array) object as a complaint", () => {
		expect(hasComplaint({ id: 1 })).toBe(true);
		expect(hasComplaint('{"id":1}')).toBe(true);
	});

	it("returns false on malformed JSON", () => {
		expect(hasComplaint("not json{")).toBe(false);
	});
});

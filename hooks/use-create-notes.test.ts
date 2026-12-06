import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/callApi", () => ({ callApi: vi.fn() }));
vi.mock("@/lib/stores/lib/use-page-store", () => ({
	default: { getState: () => ({ stage: "dev" }) },
}));
vi.mock("@/lib/stores/lib/use-login-store", () => ({
	default: { getState: () => ({ email: "u@e.com" }) },
}));

import { callApi } from "@/lib/callApi";
import { useCreateNotes } from "@/hooks/use-create-notes";

const mockedCallApi = callApi as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
	mockedCallApi.mockReset();
	mockedCallApi.mockResolvedValue({});
	localStorage.clear();
	localStorage.setItem("ses", "tok");
	localStorage.setItem("access.partner_id", "100");
	localStorage.setItem("co_partner_id", "200");
});

describe("useCreateNotes", () => {
	it("maps agency_emp to the agency resource type and stamps the author", async () => {
		localStorage.setItem("access.type", "agency_emp");

		await useCreateNotes("Called the client");

		const [payload, isSes, url] = mockedCallApi.mock.calls[0];
		expect(payload.resource_type).toBe(134283309);
		expect(payload.b2bpartner_mapping_id).toBe("100");
		expect(payload.resource_id).toBe("200");
		expect(payload.notes).toContain("Called the client by u@e.com at");
		expect(isSes).toBe(false);
		expect(url).toContain("/agency?ses=tok");
	});

	it("includes the piggyback email in the note when present", async () => {
		localStorage.setItem("access.type", "agency_emp");
		localStorage.setItem("piggybackEmail", "pig@e.com");

		await useCreateNotes("Note");

		expect(mockedCallApi.mock.calls[0][0].notes).toContain("by u@e.com via pig@e.com at");
	});

	it("passes through unmapped access types and uses their resource type", async () => {
		localStorage.setItem("access.type", "affiliate");

		await useCreateNotes("Note");

		const [payload, , url] = mockedCallApi.mock.calls[0];
		expect(payload.resource_type).toBe(134283304);
		expect(url).toContain("/affiliate?ses=tok");
	});
});

import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/callApi", () => ({ callApi: vi.fn() }));
vi.mock("@/lib/stores/lib/use-page-store", () => ({
	default: { getState: () => ({ stage: "dev" }) },
}));
vi.mock("@/shared/urls", () => ({
	apis: { dev: { creditLineReportApi: "https://reports.test" } },
}));

import { callApi } from "@/lib/callApi";
import { useGetCreditLogs, useGenerateCreditLineReport } from "@/hooks/use-credit-logs";

const mockedCallApi = callApi as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
	mockedCallApi.mockReset();
	localStorage.setItem("ses", "tok");
});

describe("useGetCreditLogs", () => {
	it("computes the start index from the page number and returns results", async () => {
		mockedCallApi.mockResolvedValue({ results: [{ id: 1 }] });
		const logs = await useGetCreditLogs(3, { account_id: 5 });
		expect(logs).toEqual([{ id: 1 }]);
		const payload = mockedCallApi.mock.calls[0][0];
		expect(payload.startIndex).toBe(10); // (3 - 1) * 5
		expect(payload.rows_to_fetch).toBe(5);
		expect(payload.account_id).toBe(5);
	});

	it("returns [] when the API responds ACCESS DENIED", async () => {
		mockedCallApi.mockResolvedValue({ results: [{ message: "ACCESS DENIED" }] });
		expect(await useGetCreditLogs(1, {})).toEqual([]);
	});
});

describe("useGenerateCreditLineReport", () => {
	it("generates then downloads the report and returns both file fields", async () => {
		mockedCallApi
			.mockResolvedValueOnce({ file_name: "report.csv" })
			.mockResolvedValueOnce({ file_url: "https://reports.test/dl/report.csv" });

		const result = await useGenerateCreditLineReport({
			from_date: "2024-01-01",
			to_date: "2024-01-31",
			account_id: 5,
		});

		expect(result).toEqual({
			file_url: "https://reports.test/dl/report.csv",
			file_name: "report.csv",
		});
		const generateUrl = mockedCallApi.mock.calls[0][2];
		expect(generateUrl).toContain("/5/credit-usage-report");
		const downloadUrl = mockedCallApi.mock.calls[1][2];
		expect(downloadUrl).toContain("/5/credit-usage-report/report.csv");
	});
});

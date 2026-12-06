import { callApi } from "@/lib/callApi";
import { apis } from "@/shared/urls";
import pageStore from "@/lib/stores/lib/use-page-store";
import dayjs from "dayjs";

export const useGetCreditLogs = async (pageNumber: number, filters: any): Promise<any[]> => {
	const data = await callApi({
		rows_to_fetch: 5,
		sql: 134679801,
		version: "1.2",
		startIndex: (pageNumber - 1) * 5 || 0,
		...filters,
	});
	if (data.results.length === 1 && data.results[0].message === "ACCESS DENIED") return [];

	return data.results;
};

export const useGenerateCreditLineReport = async (filters: any) => {
	const { stage } = pageStore.getState();
	const ses = localStorage.getItem("ses") || "";
	const generateCreditLineReport = await callApi(
		{
			from_utc: new Date(filters.from_date).getTime() / 1000,
			to_utc: dayjs(filters.to_date).endOf("day").unix(),
			account_id: filters.account_id,
		},
		false,
		apis[stage].creditLineReportApi + `/${filters.account_id}/credit-usage-report?ses=${ses}`,
		"POST",
	);

	const downloadCreditLineReport = await callApi(
		false,
		false,
		apis[stage].creditLineReportApi +
			`/${filters.account_id}/credit-usage-report/${generateCreditLineReport.file_name}?ses=${ses}`,
		"GET",
	);
	return { file_url: downloadCreditLineReport.file_url, file_name: generateCreditLineReport.file_name };
};

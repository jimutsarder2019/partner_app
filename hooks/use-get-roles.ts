import { callApi } from "@/lib/callApi";

export const useGetRoles = async () => {
	const response = await callApi({
		sql: 134679986,
		version: "1.0",
	});
	const data = response.results || [];

	if (data.length === 1 && data[0].message === "ACCESS DENIED") return [];

	return data || [];
};
import { callApi } from "@/lib/callApi";

export interface AccountOption {
  id: number;
  name: string;
  displayName: string; // This will be the concatenated format: "account_id - account_name"
  account_type: string;
}

export const fetchAccountsByEmail = async (
  email: string
): Promise<AccountOption[]> => {
  try {
    const payload = {
      sql: 139722951,
      email: email,
      version: "1.1",
    };

    const apiUrl = process.env.NEXT_PUBLIC_SQL_TEMPLATE_RUN_API;
    const response = await callApi(payload, false, apiUrl);

    // Transform the response to match our AccountOption interface
    if (response && response.results && Array.isArray(response.results)) {
      return response.results.map((account: any) => ({
        id: account.account_id,
        name: account.account_name,
        displayName: `${account.account_id} - ${account.account_name}`,
        account_type: account.account_type,
      }));
    }

    return [];
  } catch (error) {
    console.error("Error fetching accounts by email:", error);
    // Return empty array on error instead of dummy data
    return [];
  }
};

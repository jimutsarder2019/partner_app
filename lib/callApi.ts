import { apis } from "@/shared/urls";
import pageStore from "@/lib/stores/lib/use-page-store";

export const callApi = async (
  payload: any = false,
  isSes = true,
  url: string = "",
  method = "POST"
) => {
  try {
    const { stage } = pageStore.getState();
    const ses = localStorage.getItem("ses");
    if (isSes) {
      if (!ses) {
        throw new Error(`Not authorized! ses missing`);
      }
    }

    const apiUrl = isSes
      ? `${apis[stage].sql_template_run}?ses=${ses}`
      : `${apis[stage].sql_template_run}`;

    const response = await fetch(url ? url : apiUrl, {
      method: method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: payload ? JSON.stringify(payload) : null,
    });

    if (!response.ok) {
      throw await response.json();
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.log("Error posting data:", error);
    throw error;
  }
};

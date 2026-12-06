"use client";
import { apis } from "@/shared/urls";
import pageStore from "@/lib/stores/lib/use-page-store";

const ForgotPassword = () => {
  const executeForgotRequest = async (payload: any): Promise<any> => {
    const { stage } = pageStore.getState();

    console.log(stage);
    console.log(process.env.NEXT_PUBLIC_FORGOT_PASSWORD_API);
    console.log(apis[stage]?.forgotPasswordApi);
    try {
      const apiUrl = apis[stage]?.forgotPasswordApi;
      if (!apiUrl) {
        return { success: false, data: "API URL is not configured" };
      }
      const response = await fetch(apiUrl, {
        method: "POST",
        mode: "cors",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Origin: window.location.origin,
          Referer: window.location.href,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ message: "Login failed" }));
        return { success: false, data: errorData?.errMsg };
      }
      const data = await response.json();
      return { success: true, data: data };
    } catch (err: any) {
    } finally {
    }
  };

  return {
    executeForgotRequest,
  };
};

export default ForgotPassword;

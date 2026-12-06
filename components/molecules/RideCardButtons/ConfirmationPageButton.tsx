import { callApi } from "@/lib/callApi";
import languageStore from "@/lib/stores/lib/use-language-store";
import pageStore from "@/lib/stores/lib/use-page-store";
import { RideListType } from "@/lib/types/ride-filters";
import { apis } from "@/shared/urls";
import { useTranslations } from "next-intl";

export const handleConfirmationPage = async (ride: RideListType) => {
  const { stage } = pageStore.getState();
  const ses = localStorage.getItem("ses");
  const { language } = languageStore.getState();

  if (ride.ride_stat !== 134610949) {
    let rideToken = "";
    if (!rideToken) {
      const url = apis[stage].accessTokens + "?ses=" + ses;

      const token = await callApi(
        {
          resource_type: 134283266,
          resource_id: ride.ride_id,
        },
        false,
        url,
        "POST"
      );
      rideToken = token.token;

      if (rideToken) {
        var rideDetailUrl = language === "zh" ? apis[stage].rideViewUrlChinese : apis[stage].rideViewUrl;
        window.open(rideDetailUrl + "?t_order=" + rideToken);
      }
    }
  }
};

export const ConfirmationPageButton = ({ ride }: { ride: any }) => {
  const t = useTranslations("rides");
  return (
    <button
      onClick={() => handleConfirmationPage(ride)}
      className="m-1 px-3 py-1.5 bg-orange-500 text-white rounded text-sm hover:bg-orange-600 transition-colors"
    >
      {t("ride_confirmation")}
    </button>
  );
};
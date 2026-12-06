import { callApi } from "@/lib/callApi";
// import loginStore from "@/lib/stores/lib/use-login-store";
import pageStore from "@/lib/stores/lib/use-page-store";
import { RideListType } from "@/lib/types/ride-filters";
import { apis } from "@/shared/urls";
import { Notifications } from "@mantine/notifications";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useCreateNotes } from "@/hooks/use-create-notes";
import { usePayByCredit } from "@/hooks/use-rides";

let paymentSuccess = false;

const addNote = async (ride: RideListType) => {
  const { stage } = pageStore.getState();
  try {
    const params = {
      resource_type: 134283272,
      resource_id: ride.dispatches[0].dispatch_id,
      notes: `Payment completed using credit line system for ride id: ${ride.ride_id}`,
    };
    const _res = await callApi(
      params,
      true,
      apis[stage].note_dispatch + "?ses=" + localStorage.getItem("ses"),
      "POST",
    );
    if (_res.note_id) {
      Notifications.show({
        title: "Success",
        message: "Note added successfully",
        color: "green",
      });
      return true;
    }
  } catch (error) {
    console.error("Add note error:", error);
    Notifications.show({
      title: "Error",
      message: `Failed to add note.`,
      color: "red",
    });
    return false;
  }
};

const pay = async (ride: RideListType, account: string) => {
	try {
    const sqlParams = {
			sql: 134679987,
			version: "1.0",
			ride_id: ride.ride_id,
		};
		const params = {
			// dispatch_amount: ride.dispatches[0].amount,
			// ride_id: ride.ride_id,
			// dispatch_currency: ride.dispatches[0].currency,
			dispatch_id: ride.dispatches[0].dispatch_id,
			agency_fleet_id: ride.fleet_id,
			notes: `Payment completed using credit line system for ride id: ${ride.ride_id}`,
		};
		const _res = await usePayByCredit(params, ride.ride_id, account);
		if (_res?.status === "success") {
		  paymentSuccess = true;
      await callApi(sqlParams);
		  await addNote(ride);
		  await useCreateNotes(
		    `Payment by credit completed for Ride ${ride.ride_id}`,
		  );
		}
		Notifications.show({
		  title: "Payment Response",
		  message: _res.message || "Payment by credit completed.",
		  color: "green",
		});
		return _res;
	} catch (error) {
		console.error("Payment error:", error);
		Notifications.show({
			title: "Payment Error",
			message: `Payment by credit failed.`,
			color: "red",
		});
	}
};

export const PayByCreditButton = ({
  ride,
  filters,
}: {
  ride: RideListType;
  filters: any;
}) => {
  const t = useTranslations("rides");
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  return (
    <button
      className={`m-1 px-3 py-1.5 bg-orange-500 text-white rounded text-sm hover:bg-orange-600 transition-colors${
        paymentSuccess ? " opacity-60 cursor-not-allowed" : ""
      }`}
      onClick={async () => {
        const response = await pay(ride, filters);
        response?.status === "success" &&
          setPaymentSuccess(true);
      }}
      disabled={paymentSuccess}
    >
      {t("pay_by_credit")}
    </button>
  );
};

export const MobilePayByCreditButton = ({
  ride,
  filters,
}: {
  ride: RideListType;
  filters: any;
}) => {
  const t = useTranslations("rides");
  return <button onClick={() => pay(ride, filters)}>{t("pay_by_credit")}</button>;
};

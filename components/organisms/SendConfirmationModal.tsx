"use client";

import { useState } from "react";
import { LuX } from "react-icons/lu";
import { useTranslations } from "next-intl";
import { apis } from "@/shared/urls";
import { callApi } from "@/lib/callApi";
import pageStore from "@/lib/stores/lib/use-page-store";
import { Notifications } from "@mantine/notifications";
import languageStore from "@/lib/stores/lib/use-language-store";
import { RideListType } from "@/lib/types/ride-filters";
import Loading from "@/shared/components/loading";

interface SendConfirmationModalProps {
  isOpen: boolean;
  confirmationType: { method: "email" | "sms" | "both" };
  ride: RideListType;
  onClose: () => void;
}

export function SendConfirmationModal({
  isOpen,
  confirmationType,
  ride,
  onClose,
}: SendConfirmationModalProps) {
  const t = useTranslations("rides");
  const tGeneric = useTranslations("generic");
  const { stage } = pageStore.getState();
  const { language: curLang } = languageStore.getState();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    phone: "",
  });

  const isEmlValid = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSend = async () => {
    setLoading(true);
    const ses = localStorage.getItem("ses");
    const tokenURL = apis[stage].accessTokens + "?ses=" + ses;

    const isEmailValidVar = isEmlValid(form.email);

    // generate token
    let rideToken = "";

    let token = await callApi(
      {
        resource_type: 134283266,
        resource_id: ride.ride_id,
      },
      false,
      tokenURL,
      "POST",
    );

    rideToken = token.token;

    let orderUrl = apis[stage].rideViewUrl + "?t_order=" + rideToken;
    const Emailpayload = {
      comm: 134414433,
      media: 134479873,
      lang: ride.subsidiary_id !== 4 ? "eng" : "zho",
      data: {
        comm: 134414433,
        media: 134479873,
        lang: ride.subsidiary_id !== 4 ? "eng" : "zho",
        no_condition: "true",
        custom_email: form.email,
        order_link: orderUrl,
      },
    };

    const SMSpayload = {
      comm: 134414340,
      media: 134479874,
      resource_id: ride.ride_id,
      data: {
        order_token: rideToken,
        name: ride.passenger_name,
        custom_text: `Thank you for choosing Elife! Your ride ID is ${ride.ride_id}. More info https://elifelimo.com/rides?t_order=${rideToken} Scheduled Date&Time: ${ride.ride_from_time_str} From: ${ride.from_address} To: ${ride.to_address}`,
        cell: form.phone,
        ride_id: ride.ride_id,
        subsidiary_id: ride.subsidiary_id,
      },
    };

    const createNote = async () => {
      return await callApi(
        {
          notes: `(Trip number: ${ride.trips[0].trip_no}) Sent confirmation text with the content: Thank you for choosing Elife! Your ride ID is ${ride.ride_id}. More info https://elifelimo.com/rides/?t_order=${rideToken} Scheduled Date & Time: ${ride.ride_from_time_str} From: ${ride.from_address} To: ${ride.to_address}`,
          resource_type: 134283272,
          resource_id: ride.dispatches[0].dispatch_id,
        },
        true,
        apis[stage].note_dispatch + "?ses=" + ses,
      );
    };

    const sendEmail = async () => {
      return await callApi(
        Emailpayload,
        false,
        apis[stage].comms_2 +
          "?ses=" +
          ses +
          "&resource_type=134283266&resource_id=" +
          ride.ride_id +
          "&order_token=" +
          rideToken,
        "POST",
      );
    };

    const sendSMS = async () => {
      return await callApi(
        SMSpayload,
        false,
        apis[stage].comms_2 + "?ses=" + ses,
        "POST",
      );
    };

    if (
      (isEmailValidVar && form.email && confirmationType.method === "email") ||
      confirmationType.method == "both"
    ) {
      await sendEmail();
    }
    if (
      (form.phone && confirmationType.method === "sms") ||
      confirmationType.method == "both"
    ) {
      await sendSMS();
    }
    await createNote();
    setLoading(false);
    Notifications.show({
      title: tGeneric("success"),
      message: t("confirmation_sent_successfully"),
      color: "green",
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-800/70 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">{t("send_confirmation")}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <LuX size={24} />
          </button>
        </div>

        <div className="p-6">
          <form className="space-y-4">
            {(confirmationType.method === "email" ||
              confirmationType.method === "both") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("email")}
                </label>
                <input
                  type="email"
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            )}
            {(confirmationType.method === "sms" ||
              confirmationType.method === "both") && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t("phone")}
                </label>
                <input
                  type="tel"
                  className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            )}
          </form>
        </div>

        <div className="flex justify-end space-x-3 p-6 border-t">
          <button
            onClick={() => {
              setForm({ email: "", phone: "" });
              setLoading(false);
              onClose();
            }}
            className="px-4 py-2 text-gray-600 bg-gray-100 rounded hover:bg-gray-200"
          >
            {tGeneric("cancel")}
          </button>
          <button
            onClick={handleSend}
            disabled={loading}
            className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
          >
            {loading ? <Loading /> : <span>{tGeneric("send")}</span>}
          </button>
        </div>
      </div>
    </div>
  );
}

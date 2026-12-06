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
import loginStore from "@/lib/stores/lib/use-login-store";
import { useCreateNotes } from "@/hooks/use-create-notes";
import Loading from "@/shared/components/loading";

interface CancelRideNoteModalProps {
	isOpen: boolean;
	ride: RideListType | null;
	onClose: () => void;
	setCurrentRide: (ride: RideListType) => void;
}

export function CancelRideNoteModal({ isOpen, ride, onClose, setCurrentRide }: CancelRideNoteModalProps) {
	const t = useTranslations("rides");
	const tGeneric = useTranslations("generic");
	const { stage } = pageStore.getState();
	const { language: curLang } = languageStore.getState();
	const { email: loginEmail } = loginStore.getState();
	const [loading, setLoading] = useState(false);
	const [form, setForm] = useState({
		note: "",
	});
	const { session_id } = loginStore.getState();

	const handleSubmit = async () => {
		if (!ride) return;
		setLoading(true);
    

		const cancelRideUrls = {
			partner: apis[stage].cancelPartnerRide + ride.ride_id + "?ses=" + session_id,
		};
		const ses = session_id;
		const tokenURL = apis[stage].accessTokens + "?ses=" + ses;
    const cancelRideUrl = cancelRideUrls.partner;
		// const cancelRideUrl =
		// 	cancelRideUrls[
		// 		ride.b2bpartner_type === 141032904
		// 			? "agency"
		// 			: ride.b2bpartner_type === 141032905
		// 				? "partner"
		// 				: ride.b2bpartner_type === 141032906
		// 					? "affiliate"
		// 					: "corporate"
		// 	];
		const notesUrl = apis[stage].note_ride;
		const commsUrl = apis[stage].comms_2;
		const rideViewUrl = apis[stage].rideViewUrl;

		const cancelTime = new Date().toISOString().slice(0, 19).replace("T", " ");

		let rideCancelNotes = `Ride ${ride.ride_id} is cancelled by ${loginEmail} at ${cancelTime}`;

		if (form.note) {
			await callApi({ stat: 134610949, cancel_reason: form.note }, true, cancelRideUrl, "PATCH");
			setCurrentRide({ ...ride, ride_stat: 134610949 });

			// get ride token
			let rideToken = ride.ride_id;

			const token = await callApi(
				{
					resource_type: 134283266,
					resource_id: rideToken,
				},
				false,
				tokenURL,
				"POST",
			);
			rideToken = token.token;

			await callApi(
				{
					resource_type: 134283282,
					note_type: 136118299,
					resource_id: ride.ride_id,
					notes: `${rideCancelNotes}: ${form.note}`,
					note_json: {
						ride_id: ride.ride_id,
						ride_stat_before: ride.ride_stat,
						ride_stat_after: 134610949,
						inserted_by: loginEmail,
						cancel_time: cancelTime,
					},
				},
				true,
				notesUrl + "?t_order=" + rideToken,
				"POST",
			);

			// Send cancellation confirmation email
			const params = {
				resource_id: ride.ride_id,
				resource_type: 134283266,
				access_token: rideToken,
			};
			let str = "";
			for (let [key, value] of Object.entries(params)) {
				str += `&${key}=${value}`;
			}
			const emailUrl = `${commsUrl}?${str.substring(1)}`;
			let payload = {
				comm: 134414454,
				media: 134479873,
				lang: curLang,
				data: {
					comm: 134414454,
					media: 134479873,
					no_condition: true,
					lang: curLang,
					order_link: `${rideViewUrl}?t_order=${rideToken}`,
				},
			};

			await callApi(payload, false, emailUrl, "POST");

			form.note = "";
			setLoading(false);
			onClose();
			Notifications.show({
				title: "Success",
				message: t("ride_cancelled_successfully"),
				color: "green",
			});

			await useCreateNotes(`Ride ${ride.ride_id} is cancelled`);
		} else {
			setLoading(false);
			Notifications.show({
				title: "Info",
				message: t("please_add_note"),
				color: "blue",
			});
			return;
		}
		setLoading(false);
	};

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 bg-gray-800/70 flex items-center justify-center z-50">
			<div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
				<div className="flex items-center justify-between p-6 border-b">
					<h2 className="text-xl font-semibold">{t("cancel_ride")}</h2>
					<button onClick={onClose} className="text-gray-400 hover:text-gray-600">
						<LuX size={24} />
					</button>
				</div>

				<div className="p-6">
					<form className="space-y-4">
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">{t("note")}</label>
							<textarea
								className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
								value={form.note}
								placeholder={t("please_add_note")}
								onChange={(e) => setForm({ ...form, note: e.target.value })}
							/>
						</div>
					</form>
				</div>

				<div className="flex justify-end space-x-3 p-6 border-t">
					<button onClick={onClose} className="px-4 py-2 text-gray-600 bg-gray-100 rounded hover:bg-gray-200">
						{tGeneric("cancel")}
					</button>
					<button onClick={handleSubmit} className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600">
						{loading ? <Loading /> : <span>{tGeneric("submit")}</span>}
					</button>
				</div>
			</div>
		</div>
	);
}

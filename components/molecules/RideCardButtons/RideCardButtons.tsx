"use client";

import { useEffect, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import RideCardButtonsModal from "../../organisms/RideCardButtonsModal";
import { RideListType } from "@/lib/types/ride-filters";

import { MoreButton } from "./MoreButton";
import { EditRideButton } from "./EditRideButton";
import { VoucherButton } from "./VoucherButton";
import { SendConfirmationButton } from "./SendConfirmationButton";
import { InvoiceButton } from "./InvoiceButton";
import { CancelRideButton } from "./CancelRide";
import { ConfirmationPageButton } from "./ConfirmationPageButton";
import { PayByCreditButton } from "./PayByCreditButton";
import pageStore from "@/lib/stores/lib/use-page-store";
import { apis } from "@/shared/urls";

const RideCardButtons = ({
	rideData,
	status,
	setSelectedRide,
	setIsSendConfirmationModalOpen,
	setConfirmationType,
	filters,
	creditInfo,
	setLoading,
	setCurrentRide,
}: {
	rideData: RideListType;
	status: number;
	setSelectedRide: (ride: RideListType) => void;
	setIsSendConfirmationModalOpen: (open: boolean) => void;
	setConfirmationType: (type: { method: "email" | "sms" | "both" }) => void;
	filters: any;
	creditInfo?: any;
	setLoading: (loading: boolean) => void;
	setCurrentRide: (ride: RideListType) => void;
}) => {
	const isMobile = useIsMobile();
	const [buttonsToShow, setButtonsToShow] = useState<string[]>([]);
	const [isModalOpen, setIsModalOpen] = useState(false);

	let amountInCreditCurrency = 0;

	const convertAmount = async (from_cur: string, to_cur: string, amount: number) => {
		const { stage } = pageStore.getState();
		let exchRateResult = await fetch(apis[stage].curExchRates + `?from_cur=${from_cur}&to_cur=${to_cur}`);
		let exchRate = await exchRateResult.json();
		return amount * exchRate.exch_rates[0].amount;
	};

	const compareAmount = async () => {
		let _convertedAmount = null;

		if (creditInfo && rideData.dispatches[0].currency.toLowerCase() !== creditInfo?.balance_currency.toLowerCase()) {

			_convertedAmount = await convertAmount(
				rideData.dispatches[0].currency,
				creditInfo?.balance_currency,
				rideData.dispatches[0].amount,
			);
			rideData.converted_amount = _convertedAmount;
			amountInCreditCurrency = _convertedAmount;
		} else {
			rideData.converted_amount = 0;
			amountInCreditCurrency = rideData.dispatches[0].amount;
		}
	};

	useEffect(() => {
		compareAmount();

		//const accountJson = filters?.account ? JSON.parse(filters.account) : null;
		let initialButtons = ["confirmationPage"];
		// For only if the ride is in the future and not cancelled
		if (new Date(rideData.ride_from_time_str).getTime() > new Date().getTime() && status !== 134610949) {
			initialButtons.push("cancelRide");
		}
		// For paid rides only
		if (status === 134610947 || status === 134610945) {
			initialButtons.push("invoice", "voucher");
		}
		// For Pending rides only, and only if the ride is in the future, and single or return ride
		if (
			status === 134610945 &&
			new Date(rideData.ride_from_time_str).getTime() > new Date().getTime() &&
			(rideData.trip_count === 1 || (rideData.trip_count === 2 && rideData.to_utc !== null))
		) {
			initialButtons.push("editRide");
		}
		// For all future paid rides only
		if (
			(status === 134610947 || status === 134610945) &&
			new Date(rideData.ride_from_time_str).getTime() > new Date().getTime()
		) {
			initialButtons.push("sendConfirmation");
		}
		// For all future unpaid rides with credit available only
		if (
			status === 134610950 &&
			creditInfo &&
			creditInfo.cap_amount - creditInfo.balance_amount > amountInCreditCurrency &&
			new Date(rideData.ride_from_time_str).getTime() > new Date().getTime()
		) {
			initialButtons.push("payByCredit");
		}
		setButtonsToShow(initialButtons);
	}, [status]);

	return (
		<div className="flex flex-row justify-end">
			<ConfirmationPageButton ride={rideData} />
			{!isMobile && (
				<div className="flex flex-row">
					{buttonsToShow.includes("cancelRide") && <CancelRideButton ride={rideData} status={status} setCurrentRide={setCurrentRide} />}
					{buttonsToShow.includes("invoice") && <InvoiceButton ride={rideData} filters={filters} />}
					{buttonsToShow.includes("voucher") && <VoucherButton ride={rideData} setLoading={setLoading} />}
					{buttonsToShow.includes("sendConfirmation") && (
						<SendConfirmationButton
							setIsSendConfirmationModalOpen={setIsSendConfirmationModalOpen}
							setConfirmationType={setConfirmationType}
						/>
					)}
					{buttonsToShow.includes("editRide") && <EditRideButton ride={rideData} setSelectedRide={setSelectedRide} />}
					{buttonsToShow.includes("payByCredit") && <PayByCreditButton ride={rideData} filters={filters} />}
				</div>
			)}
			{isMobile && buttonsToShow.length > 1 && <MoreButton setIsModalOpen={setIsModalOpen} />}
			<RideCardButtonsModal
				buttons={buttonsToShow}
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				rideData={rideData}
				setSelectedRide={setSelectedRide}
				setIsSendConfirmationModalOpen={setIsSendConfirmationModalOpen}
				setConfirmationType={setConfirmationType}
				creditInfo={creditInfo}
				filters={filters}
			/>
		</div>
	);
};

export default RideCardButtons;

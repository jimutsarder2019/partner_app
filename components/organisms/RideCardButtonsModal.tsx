"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslations } from "next-intl";

import { VoucherButton } from "../molecules/RideCardButtons/VoucherButton";
import { MobileEditRideButton } from "../molecules/RideCardButtons/EditRideButton";
import { MobileSendConfirmationButton } from "../molecules/RideCardButtons/SendConfirmationButton";
import { MobileInvoiceButton } from "../molecules/RideCardButtons/InvoiceButton";
import { MobileCancelRideButton } from "../molecules/RideCardButtons/CancelRide";
import { MobilePayByCreditButton } from "../molecules/RideCardButtons/PayByCreditButton";
import { RideListType } from "@/lib/types/ride-filters";

interface RideCardButtonsModalProps {
	isOpen: boolean;
	onClose: () => void;
	rideData: RideListType;
	buttons: string[];
	setSelectedRide: (ride: RideListType) => void;
	setIsSendConfirmationModalOpen: (open: boolean) => void;
	setConfirmationType: (type: { method: "email" | "sms" | "both" }) => void;
	filters: any;
	creditInfo?: any;
}

const RideCardButtonsModal = ({
	isOpen,
	onClose,
	rideData,
	buttons,
	setSelectedRide,
	setIsSendConfirmationModalOpen,
	setConfirmationType,
	filters,
	creditInfo,
}: RideCardButtonsModalProps) => {
	const isMobile = useIsMobile();
	const t = useTranslations("rides");

	if (!isOpen) return null;

	return (
		<div
			className={`fixed inset-0 bg-gray-800/70 flex ${isMobile ? "items-end" : "items-center"} justify-center z-50`}
			onClick={(event) => {
				if (!document.getElementById("modal-content")?.contains(event.target as Node)) onClose();
			}}
		>
			<div className="bg-white rounded-lg w-full max-h-[90vh] overflow-y-auto" id="modal-content">
				<div
					className={`bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full ${
						!isMobile ? "mx-4 max-w-md" : "mt-4 overflow-y-scroll mx-0"
					}`}
					style={isMobile ? { maxHeight: "80%" } : {}}
				>
					{/* Modal Header */}
					{/* <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
						<button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
							<X size={20} />
						</button>
					</div> */}

					{/* Modal Body */}
					<div className="space-y-4">
						{buttons.includes("invoice") && <MobileInvoiceButton ride={rideData} filters={filters} />}
						{buttons.includes("voucher") && <VoucherButton ride={rideData} />}
						{buttons.includes("sendConfirmation") && (
							<MobileSendConfirmationButton
								ride={rideData}
								setIsSendConfirmationModalOpen={setIsSendConfirmationModalOpen}
								setConfirmationType={setConfirmationType}
							/>
						)}
						{buttons.includes("cancelRide") && <MobileCancelRideButton ride={rideData} filters={filters} />}
						{buttons.includes("editRide") && <MobileEditRideButton ride={rideData} setSelectedRide={setSelectedRide} />}
						{buttons.includes("payByCredit") && (
							<MobilePayByCreditButton ride={rideData} filters={filters} creditInfo={creditInfo} />
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default RideCardButtonsModal;

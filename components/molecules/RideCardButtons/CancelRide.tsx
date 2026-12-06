import { useState } from "react";
import { RideListType } from "@/lib/types/ride-filters";
import { useTranslations } from "next-intl";
import { CancelRideNoteModal } from "@/components/organisms/CancelRideNoteModal";

export const CancelRideButton = ({ ride, status, setCurrentRide }: { ride: any; status: number; setCurrentRide: (ride: RideListType) => void }) => {
	const [showConfirmCancel, setShowConfirmCancel] = useState(false);
	const [selectedRide, setSelectedRide] = useState<RideListType | null>(null);
	const t = useTranslations("rides");

	return (
		<>
			<button
				disabled={status === 134610949}
				className="m-1 px-3 py-1.5 bg-orange-500 text-white rounded text-sm hover:bg-orange-600 transition-colors"
				onClick={() => {
					setShowConfirmCancel(true);
					setSelectedRide(ride);
				}}
			>
				{t("cancel_ride")}
			</button>
			<CancelRideNoteModal isOpen={showConfirmCancel} onClose={() => setShowConfirmCancel(false)} ride={selectedRide} setCurrentRide={setCurrentRide} />
		</>
	);
};

export const MobileCancelRideButton = ({ ride, status, setCurrentRide }: { ride: any; status: number; setCurrentRide: (ride: RideListType) => void }) => {
	const [showConfirmCancel, setShowConfirmCancel] = useState(false);
	const [selectedRide, setSelectedRide] = useState<RideListType | null>(null);
	const t = useTranslations("rides");
	return (
		<>
			<button
				disabled={status === 134610949}
				onClick={() => {
					setShowConfirmCancel(true);
					setSelectedRide(ride);
				}}
				className="w-full m-1 px-3 py-1.5 text-sm hover:text-orange-600 transition-colors"
			>
				{t("cancel_ride")}
			</button>
			<CancelRideNoteModal isOpen={showConfirmCancel} onClose={() => setShowConfirmCancel(false)} ride={selectedRide} setCurrentRide={setCurrentRide} />
		</>
	);
};

import { RideListType } from "@/lib/types/ride-filters";
import { useTranslations } from "next-intl";

export const EditRideButton = ({
	ride,
	setSelectedRide,
}: {
	ride: RideListType;
	setSelectedRide: (ride: RideListType) => void;
}) => {
	const t = useTranslations("rides");
	const handleEditRide = () => {
		setSelectedRide(ride);
	};
	return (
		<button
			onClick={handleEditRide}
			className="m-1 px-3 py-1.5 bg-orange-500 text-white rounded text-sm hover:bg-orange-600 transition-colors"
		>
			{t("edit_ride")}
		</button>
	);
};

export const MobileEditRideButton = ({
	ride,
	setSelectedRide,
}: {
	ride: RideListType;
	setSelectedRide: (ride: RideListType) => void;
}) => {
	const t = useTranslations("rides");
	const handleEditRide = () => {
		setSelectedRide(ride);
	};
	return (
		<button onClick={handleEditRide} className="w-full m-1 px-3 py-1.5 text-sm hover:text-orange-600 transition-colors">
			{t("edit_ride")}
		</button>
	);
};

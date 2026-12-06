"use client";

import { Divider } from "@mantine/core";
import { LuCircleDotDashed } from "react-icons/lu";
import { FaUser } from "react-icons/fa";
import { FaArrowDownLong } from "react-icons/fa6";
import { MdGpsFixed } from "react-icons/md";
import { useEffect, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslations } from "next-intl";
import RideCardButtons from "./RideCardButtons/RideCardButtons";
import { RideListType } from "@/lib/types/ride-filters";
import { SendConfirmationModal } from "../organisms/SendConfirmationModal";
import AddRideAgent from "./addRideAgent";

interface RideCardProps {
	ride: RideListType;
	filters: any;
	creditInfo?: any;
	setSelectedRide: (ride: RideListType) => void;
	setLoading: (loading: boolean) => void;
	users: {emp_id: number, first_name: string, email: string, phone: string}[];
}

const MultidayRide = ({
	ride,
	selectedTrip,
	setSelectedTrip,
}: {
	ride: RideListType;
	selectedTrip: number;
	setSelectedTrip: (trip: number) => void;
}) => {
	const trips = ride.trips;
	const t = useTranslations("rides");
	const tGeneric = useTranslations("generic");
	return (
		<div>
			<div className="flex overflow-x-auto mb-2">
				{ride.trips.map((trip, index) => (
					<button
						key={index}
						className={`p-1 m-2 ${selectedTrip === index ? "border-b-[2px] border-b border-b-orange-500" : ""}`}
						onClick={() => setSelectedTrip(index)}
					>
						{t(`trip`)} {trip.trip_no + 1}
					</button>
				))}
			</div>
			{trips[selectedTrip].trip_duration > 0 && trips[selectedTrip].trip_distance < 10 ? (
				<div className="mb-2">
					<div className="flex items-start gap-3">
						<div className="flex-1">
							<div className="flex items-start gap-2 items-center">
								<LuCircleDotDashed size={24} strokeWidth={1} className="text-blue-500" />
								<div className="text-sm font-medium text-gray-900 dark:text-white">
									{trips[selectedTrip].trip_from_address}
								</div>
							</div>
							<div className="text-xs text-gray-500">
								{t("pickup_time")}: <span className="font-bold">{trips[selectedTrip].trip_start_time_str}</span>
							</div>
							<div className="text-xs text-gray-500">
								{t("duration")}:{" "}
								<span className="font-bold">
									{Math.ceil(trips[selectedTrip].trip_duration / 60)} {tGeneric("mins")}
								</span>
							</div>
						</div>
					</div>
				</div>
			) : (
				<div className="mb-2">
					<div className="flex items-start gap-3">
						<div className="flex-1">
							<div className="flex items-start gap-2 items-center">
								<LuCircleDotDashed size={24} strokeWidth={1} className="text-blue-500" />
								<div className="text-sm font-medium text-gray-900 dark:text-white">
									{trips[selectedTrip].trip_from_address}
								</div>
							</div>
							<div className="text-xs text-gray-500">
								{t("pickup_time")}: <span className="font-bold">{trips[selectedTrip].trip_start_time_str}</span>
							</div>
						</div>
					</div>

					<FaArrowDownLong className="ml-1 my-3" color="var(--brand-primary)" />

					<div className="flex items-start gap-3">
						<div className="flex-1">
							<div className="flex gap-2 items-center">
								<LuCircleDotDashed size={24} strokeWidth={1} className="text-green-500" />
								<div className="text-sm font-medium text-gray-900 dark:text-white">
									{trips[selectedTrip].trip_to_address}
								</div>
							</div>
							<div className="text-xs text-gray-500">
								{t("booked_time")}: <span className="font-bold">{ride.ride_booked_time}</span>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

const RoundTrip = ({
	ride,
	selectedTrip,
	setSelectedTrip,
}: {
	ride: RideListType;
	selectedTrip: number;
	setSelectedTrip: (trip: number) => void;
}) => {
	const t = useTranslations("rides");
	return (
		<div>
			<div className="flex overflow-x-auto mb-2">
				{[1, 2].map((trip, index) => (
					<button
						key={index}
						className={`p-1 m-2 ${selectedTrip === index ? "border-b-[2px] border-b border-b-orange-500" : ""}`}
						onClick={() => setSelectedTrip(index)}
					>
						{t(`trip`)} {trip}
					</button>
				))}
			</div>
			<div className="mb-2">
				<div className="flex items-start gap-3">
					<div className="flex-1">
						<div className="flex items-start gap-2 items-center">
							<LuCircleDotDashed size={24} strokeWidth={1} className="text-blue-500" />
							<div className="text-sm font-medium text-gray-900 dark:text-white">
								{selectedTrip === 0 ? ride.from_address : ride.to_address}
							</div>
						</div>
						<div className="text-xs text-gray-500">
							{t("pickup_time")}:{" "}
							<span className="font-bold">{selectedTrip === 0 ? ride.ride_from_time_str : ride.ride_to_time_str}</span>
						</div>
					</div>
				</div>

				<FaArrowDownLong className="ml-1 my-3" color="var(--brand-primary)" />

				<div className="flex items-start gap-3">
					<div className="flex-1">
						<div className="flex gap-2 items-center">
							<LuCircleDotDashed size={24} strokeWidth={1} className="text-green-500" />
							<div className="text-sm font-medium text-gray-900 dark:text-white">
								{selectedTrip === 0 ? ride.to_address : ride.from_address}
							</div>
						</div>
						<div className="text-xs text-gray-500">
							{t("booked_time")}: <span className="font-bold">{ride.ride_booked_time}</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

const HourlyRide = ({ ride }: { ride: RideListType }) => {
	const t = useTranslations("rides");
	const tGeneric = useTranslations("generic");
	return (
		<div>
			<div className="mb-2">
				<div className="flex items-start gap-3">
					<div className="flex-1">
						<div className="flex items-start gap-2 items-center">
							<LuCircleDotDashed size={24} strokeWidth={1} className="text-blue-500" />
							<div className="text-sm font-medium text-gray-900 dark:text-white">{ride.from_address}</div>
						</div>
						<div className="text-xs text-gray-500">
							{t("pickup_time")}: <span className="font-bold">{ride.ride_from_time_str}</span>
						</div>
						<div className="text-xs text-gray-500">
							{t("duration")}:{" "}
							<span className="font-bold">
								{Math.ceil(ride.duration / 60)} {tGeneric("mins")}
							</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

const OneWayRide = ({ ride }: { ride: RideListType }) => {
	const t = useTranslations("rides");
	return (
		<div>
			<div className="mb-2">
				<div className="flex items-start gap-3">
					<div className="flex-1">
						<div className="flex items-start gap-2 items-center">
							<LuCircleDotDashed size={24} strokeWidth={1} className="text-blue-500" />
							<div className="text-sm font-medium text-gray-900 dark:text-white">{ride.from_address}</div>
						</div>
						<div className="text-xs text-gray-500">
							{t("pickup_time")}: <span className="font-bold">{ride.ride_from_time_str}</span>
						</div>
					</div>
				</div>

				<FaArrowDownLong className="ml-1 my-3" color="var(--brand-primary)" />

				<div className="flex items-start gap-3">
					<div className="flex-1">
						<div className="flex gap-2 items-center">
							<LuCircleDotDashed size={24} strokeWidth={1} className="text-green-500" />
							<div className="text-sm font-medium text-gray-900 dark:text-white">{ride.to_address}</div>
						</div>
						<div className="text-xs text-gray-500">
							{t("booked_time")}: <span className="font-bold">{ride.ride_booked_time}</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export function RideCard({ ride, filters, setSelectedRide, creditInfo, setLoading, users }: RideCardProps) {
	const [isSendConfirmationModalOpen, setIsSendConfirmationModalOpen] = useState(false);
	const [confirmationType, setConfirmationType] = useState<{ method: "email" | "sms" | "both" }>({
		method: "both",
	});
	const [showContactForm, setShowContactForm] = useState(false);
	const [selectedTrip, setSelectedTrip] = useState(0);
	const [currentRide, setCurrentRide] = useState<RideListType>(ride);
	const isMobile = useIsMobile();
	const t = useTranslations("rides");
	const rideStatusMap: { [key: number]: string } = {
		134610945: t("pending"),
		134610946: t("rejected"),
		134610947: t("accepted"),
		134610948: t("dispatched"),
		134610949: t("cancelled"),
		134610950: t("unpaid"),
		134610951: t("deleted"),
	};
	const [rideStatus, setRideStatus] = useState(rideStatusMap[currentRide.ride_stat]);

	useEffect(() => {
		setRideStatus(rideStatusMap[currentRide.ride_stat]);
	}, [currentRide.ride_stat]);

	return (
		<div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-4">
			<div className={`flex ${isMobile ? "flex-col" : "flex-row"}`}>
				<div className={`${isMobile ? "w-full" : "w-1/2"} pl-2`}>
					<div className="flex items-center justify-between mb-4">
						<div className="flex items-center gap-3">
							<span className="py-1 text-md font-bold dark:text-white">{rideStatus}</span>
							<span className="px-3 py-1 text-sm font-bold text-orange-500">{ride.ride_id}</span>
							{ride.pricing_terms === 1 && (
								<span className="font-bold text-xs border border-orange-500 bg-orange-500 text-white rounded p-2">
									{t("non-refundable")}
								</span>
							)}
						</div>
					</div>

					{/* Location Details */}
					{ride.trip_count > 1 && ride.to_utc === null ? (
						<MultidayRide ride={ride} selectedTrip={selectedTrip} setSelectedTrip={setSelectedTrip} />
					) : ride.trip_count === 1 && ride.duration > 0 && ride.distance < 10 ? <HourlyRide ride={ride} />
					: ride.trip_count === 2 && ride.to_utc !== null ? (
						<RoundTrip ride={ride} selectedTrip={selectedTrip} setSelectedTrip={setSelectedTrip} />
					) : ride.trip_count === 1 && <OneWayRide ride={ride} />}
				</div>
				<Divider
					orientation={isMobile ? "horizontal" : "vertical"}
					className={isMobile ? "my-4" : "mx-4"}
					h={isMobile ? 20 : undefined}
				/>
				<div className={`${isMobile ? "w-full" : "w-1/2"} pl-2`}>
					{/* Header */}
					<div className="flex items-center justify-between mb-4">
						<div className="flex items-center gap-3">
							<div className=" flex items-center gap-2 text-sm text-gray-500">
								<FaUser size={16} color="var(--brand-primary)" />
								{ride.passenger_name}
							</div>
							<div className="flex items-center gap-2 text-sm text-gray-500">
								<MdGpsFixed size={20} color="var(--brand-primary)" />
								<span>{ride.country}</span>
							</div>
						</div>
						{!isMobile && (
							<div className="text-right">
								<div className="text-xl font-bold text-orange-500 dark:text-orange-500">
									{ride.dispatches[0].currency}{" "}
									{ride.dispatches[0].amount.toLocaleString(undefined, {
										minimumFractionDigits: 2,
										maximumFractionDigits: 2,
									})}
								</div>
							</div>
						)}
					</div>
					{/* Agency Information */}
					<div className="p-3 mb-4">
						<div className="flex flex-col gap-2 text-sm">
							<div className={`${isMobile ? "flex gap-2" : "flex items-center gap-2"}`}>
								<span className="text-gray-600 dark:text-gray-400">{t("agency")}:</span>
								<div className="font-medium dark:text-gray-400">{ride.type_name}</div>
							</div>
							<div className={`${isMobile ? "flex gap-2" : "flex items-center gap-2"}`}>
								<span className="text-gray-600 dark:text-gray-400">{t("agency_ref")}:</span>
								<div className="font-medium dark:text-gray-400">{ride.reference}</div>
							</div>
							<div className={`${isMobile ? "flex gap-2" : "flex items-center gap-2"}`}>
								<span className="text-gray-600 dark:text-gray-400">{t("agent")}:</span>
								<AddRideAgent ride={ride} users={users} />
							</div>
						</div>

						{isMobile && (
							<div className="pt-4">
								<div className="text-xl font-bold text-orange-500 dark:text-orange-500">
									{ride.dispatches[0].currency} {ride.dispatches[0].amount}
								</div>
							</div>
						)}

						{/* Inline Contact Form */}
						{showContactForm && (
							<div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded border">
								<div className="grid grid-cols-2 gap-2 mb-2">
									<select className="px-2 py-1 border rounded text-sm">
										<option>{t("personal")}</option>
										<option>{t("company")}</option>
									</select>
									<button onClick={() => setShowContactForm(false)} className="text-red-500 hover:text-red-700 text-sm">
										{t("cancel")}
									</button>
								</div>
							</div>
						)}
					</div>
				</div>
			</div>
			<Divider my="md" />

			{/* Action Buttons */}
			<div className="flex justify-end flex-wrap gap-2">
				<RideCardButtons
					rideData={currentRide}
					status={currentRide.ride_stat}
					setSelectedRide={setSelectedRide}
					setIsSendConfirmationModalOpen={setIsSendConfirmationModalOpen}
					setConfirmationType={setConfirmationType}
					filters={filters}
					creditInfo={creditInfo}
					setLoading={setLoading}
					setCurrentRide={setCurrentRide}
				/>
			</div>
			<SendConfirmationModal
				isOpen={isSendConfirmationModalOpen}
				onClose={() => setIsSendConfirmationModalOpen(false)}
				confirmationType={confirmationType}
				ride={ride}
			/>
		</div>
	);
}

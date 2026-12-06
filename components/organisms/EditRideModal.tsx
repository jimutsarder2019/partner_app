"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import useGetLocation from "@/hooks/use-get-location";
// import { countries } from "@/data/countries_list";
import Loading from "@/shared/components/loading";
import { useTranslations } from "next-intl";
import { useIsMobile } from "@/hooks/use-mobile";
import { useEditRide, useGetRideQuote, useEditRidePassenger } from "@/hooks/use-rides";
import { MdDelete } from "react-icons/md";
import { RiRefreshLine } from "react-icons/ri";
import { FaCar } from "react-icons/fa";
import { DateInput } from "@mantine/dates";
import MultiStageDropdown from "./MultiStageDropdown";
import { callApi } from "@/lib/callApi";
import { RideListType } from "@/lib/types/ride-filters";
import { Notifications } from "@mantine/notifications";
import LocationDropdown from "../atoms/LocationDropdown";

interface EditRideModalProps {
	ride: RideListType | null;
	account: string;
	isOpen: boolean;
	onClose: () => void;
	setSelectedRide: (ride: RideListType | null) => void;
}

interface VehicleClassesType {
	id: number;
	name: string;
	category_name: string;
}

interface TripPlaceType {
	place: {
		google_place_id: string;
		id: number;
		name: string;
		address: {
			country: string;
			formatted_address: string;
			id: number;
			lat: number;
			lng: number;
			postal_code: string;
			region: string;
			street_name: string;
			street_number: string;
			town: string;
		};
	};
	time: {
		daylight: number;
		time_str: string;
		timezone_str: string;
		date_str: string;
		hour: string;
		minute: string;
		utc: number;
	};
}

interface TripFlightType {
	airline: {
		code: string;
		name: string;
	};
	flight: {
		number: string;
		date: string;
		time: string;
	};
	flight_sch: {
		id: number;
		number: string;
		date: string;
		time: string;
	};
}

interface TripDataType {
	id: number;
	distance: number;
	meet_n_greet: number;
	driver_instruction: string;
	driver_sign: string;
	duration: number;
	trip_type: number;
	trip_no: number;
	is_dispatched: number;
	from: TripPlaceType;
	from_flight: TripFlightType;
	to: TripPlaceType;
	to_flight: TripFlightType;
}

interface FormattedVehicleClassesType {
	value?: string;
	label: string;
	options?: FormattedVehicleClassesType[];
}

export function EditRideModal({ ride, account, isOpen, onClose, setSelectedRide }: EditRideModalProps) {
	const [vehicleClasses, setVehicleClasses] = useState<FormattedVehicleClassesType[]>([]);
	const hrs = [
		"00",
		"01",
		"02",
		"03",
		"04",
		"05",
		"06",
		"07",
		"08",
		"09",
		"10",
		"11",
		"12",
		"13",
		"14",
		"15",
		"16",
		"17",
		"18",
		"19",
		"20",
		"21",
		"22",
		"23",
	];
	const mins = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];
	const [selectedTab, setSelectedTab] = useState<"customer" | "ride">("customer");
	const [selectedTrip, setSelectedTrip] = useState(0);
	const [loadingQuote, setLoadingQuote] = useState(false);
	const [quote_id, setQuoteId] = useState("");
	const [quote_amount, setQuoteAmount] = useState<{ amount: number; currency: string } | null>(null);
	const [formData, setFormData] = useState({
		salutation: "none",
		first_name: "",
		middle_name: "",
		last_name: "",
		email: "",
		phone: [""],
		accounts: [{ name: "", id: "" }],
		sign_message: "",
		notes_to_driver: "",
		vehicle: "",
		trips: [
			{
				id: 0,
				distance: 0,
				meet_n_greet: 0,
				driver_instruction: "",
				driver_sign: "",
				duration: 0,
				trip_type: 0,
				trip_no: 0,
				is_dispatched: 0,
				from: {
					place: {
						google_place_id: "",
						id: 0,
						name: "",
						address: {
							country: "",
							formatted_address: "",
							id: 0,
							lat: 0,
							lng: 0,
							postal_code: "",
							region: "",
							street_name: "",
							street_number: "",
							town: "",
						},
					},
					time: {
						daylight: 1,
						time_str: "",
						timezone_str: "",
						date_str: "",
						hour: "",
						minute: "",
						utc: 0,
					},
				},
				from_flight: {
					airline: {},
					flight: {},
					flight_sch: {},
				},
				to: {
					place: {
						address: {
							country: "",
							formatted_address: "",
							id: 0,
							lat: 0,
							lng: 0,
							postal_code: "",
							region: "",
							street_name: "",
							street_number: "",
							town: "",
						},
						google_place_id: "",
						id: 0,
						name: "",
					},
					time: {
						daylight: 0,
					},
				},
				to_flight: {
					airline: {},
					flight: {},
					flight_sch: {},
				},
			},
		],
	});
	const t = useTranslations("rides");
	const tGeneric = useTranslations("generic");
	const [pageReady, setPageReady] = useState(true);
	const isMobile = useIsMobile();

	const setLocationData = async (data: string, field: string) => {
		const locationData = JSON.parse(data).place_detail.result;

		let addressComponents = locationData.address_components;
		let formattedAddress = locationData.formatted_address;
		let streetNumber = "";
		let streetName = "";
		let streetType = "";
		let country = "";
		let town = "";
		let postalCode = "";
		let region = "";

		for (const component of addressComponents) {
			if (component.types.includes("street_number")) {
				streetNumber = component.long_name;
			} else if (component.types.includes("route")) {
				streetName = component.long_name;
			} else if (component.types.includes("street_address")) {
				streetType = component.long_name;
			} else if (component.types.includes("country")) {
				country = component.long_name;
			} else if (component.types.includes("locality") || component.types.includes("administrative_area_level_2")) {
				town = component.long_name;
			} else if (component.types.includes("postal_code")) {
				postalCode = component.long_name;
			} else if (component.types.includes("administrative_area_level_1")) {
				region = component.long_name;
			}
		}

		if (country === "United States of America" ? (country = country.split(" ").slice(0, 2).join(" ")) : null)
			if (country === "Türkiye") {
				country = "Turkey";
			}

		let value = {
			place: {
				google_place_id: locationData.place_id,
				id: locationData.place_id,
				name: locationData.name,
				address: {
					country: country,
					formatted_address: formattedAddress,
					id: locationData.place_id,
					lat: locationData.geometry.location.lat,
					lng: locationData.geometry.location.lng,
					postal_code: postalCode,
					region: region,
					street_name: streetName,
					street_number: streetNumber,
					town: town,
				},
			},
		};

		if (field.includes("trips[")) {
			const tripIndex = field.split("[")[1].split("]")[0];
			const tripFields = field.split(".");
			const tripField: "from" | "to" = tripFields[1] as "from" | "to";
			if (tripFields[2] === "place") {
				setFormData((prev) => {
					return {
						...prev,
						trips: prev.trips.map((trip, index) =>
							index === parseInt(tripIndex)
								? {
										...trip,
										[tripField]: {
											...trip[tripField],
											...value,
										},
								  }
								: trip
						),
					};
				});
			}
		}
	};

	const formatVehicleClasses = (vehicleClasses: VehicleClassesType[]) => {
		const formattedVehicleClasses: FormattedVehicleClassesType[] = [];

		vehicleClasses.forEach((vehicleClass) => {
			const existingCategory = formattedVehicleClasses.find((vc) => vc.label === vehicleClass.category_name);
			if (existingCategory) {
				existingCategory?.options?.push({
					value: (vehicleClass.id as unknown as string) || "",
					label: vehicleClass.name,
				});
			} else {
				formattedVehicleClasses.push({
					label: vehicleClass.category_name,
					options: [
						{
							value: (vehicleClass.id as unknown as string) || "",
							label: vehicleClass.name,
						},
					],
				});
			}
		});

		return formattedVehicleClasses;
	};

	const getVehicleClasses = async () => {
		const vehicleClasses = await callApi({
			sql: 134679525,
			version: "1.0",
		});
		setVehicleClasses(formatVehicleClasses(vehicleClasses?.results || []));
	};

	const getRideInfo = async (rideId: string) => {
		const rideInfo = await callApi({
			sql: 134678968,
			version: "1.0",
			rideid: rideId,
		});
		setFormData((prev) => ({
			...prev,
			vehicle: rideInfo?.ride[0]?.vehicle_class_id || "",
			sign_message: rideInfo?.ride[0]?.sign_message || "",
			notes_to_driver: rideInfo?.ride[0]?.driver_instruction || "",
			pickup_location: rideInfo?.ride[0]?.from?.place?.address?.formatted_address || "",
			dropoff_location: rideInfo?.ride[0]?.to?.place?.address?.formatted_address || "",
			pickup_date: rideInfo?.ride[0]?.from?.time?.time_str.split(" ")[0] || "",
			pickup_hour: rideInfo?.ride[0]?.from?.time?.time_str.split(" ")[1].split(":")[0] || "00",
			pickup_minute: rideInfo?.ride[0]?.from?.time?.time_str.split(" ")[1].split(":")[1] || "00",
		}));
	};

	const getTripsInfo = async (rideId: string) => {
		const tripsInfo = await callApi({
			sql: 134678972,
			version: "1.0",
			rideid: rideId,
		});
		setFormData((prev) => ({
			...prev,
			trips: tripsInfo?.trips.map((trip: any) => ({
				...trip,
				from: {
					...trip.from,
					place: {
						...trip.from.place,
						address: {
							...trip.from.place.address,
							formatted_address: trip.from.place.address.formatted_address,
						},
					},
					time: {
						...trip.from.time,
						date_str: trip.from.time.time_str.split(" ")[0],
						hour: trip.from.time.time_str.split(" ")[1].split(":")[0],
						minute: trip.from.time.time_str.split(" ")[1].split(":")[1],
					},
				},
			})),
		}));
	};

	const getCustomerInfo = async (customerId: string) => {
		const customerInfo = await callApi({
			sql: 134678914,
			version: "1.0",
			customer_id: customerId,
		});
		setFormData((prev) => ({
			...prev,
			first_name: customerInfo?.person?.first_name || "",
			middle_name: customerInfo?.person?.middle_name || "",
			last_name: customerInfo?.person?.last_name || "",
			email: customerInfo?.email || "",
			phone: [customerInfo?.cell_phone.map((phone: { number: any }) => phone.number).join(", ") || ""],
			salutation: customerInfo?.person?.salutation || "None",
		}));
	};

	const handleTabChange = (tab: "customer" | "ride") => {
		setSelectedTab(tab);
	};

	useEffect(() => {
		setPageReady(false);
		setQuoteAmount(null);
		setQuoteId("");
		const getInitials = async () => {
			if (ride) {
				await getVehicleClasses();
				await getRideInfo(ride.ride_id);
				await getTripsInfo(ride.ride_id);
				await getCustomerInfo(ride.customer_id);
				setPageReady(true);
			}
		};
		getInitials();
	}, [ride]);

	const handleInputChange = (field: string, value: string) => {
		if (field.includes("trips[")) {
			const tripIndex = field.split("[")[1].split("]")[0];
			const tripFields = field.split(".");
			const tripField: "from" | "to" = tripFields[1] as "from" | "to";
			if (tripFields[2] === "place") {
				setFormData((prev) => {
					return {
						...prev,
						trips: prev.trips.map((trip, index) =>
							index === parseInt(tripIndex)
								? {
										...trip,
										[tripField]: {
											...trip[tripField],
											place: {
												...(trip[tripField]?.place || {}),
												address: {
													...(trip[tripField]?.place?.address || {}),
													formatted_address: value,
												},
											},
										},
								  }
								: trip
						),
					};
				});
			}
			if (tripFields[2] === "time" && tripField === "from") {
				setFormData((prev) => {
					return {
						...prev,
						trips: prev.trips.map((trip, index) =>
							index === parseInt(tripIndex)
								? {
										...trip,
										[tripField]: {
											...trip[tripField],
											time: {
												...(trip[tripField]?.time || {}),
												date_str: tripFields[3] === "date_str" ? value : trip[tripField]?.time?.date_str,
												hour: tripFields[3] === "hour" ? value : trip[tripField]?.time?.hour,
												minute: tripFields[3] === "minute" ? value : trip[tripField]?.time?.minute,
												time_str: value + " " + trip[tripField]?.time?.hour + ":" + trip[tripField]?.time?.minute,
												utc:
													new Date(
														value + " " + trip[tripField]?.time?.hour + ":" + trip[tripField]?.time?.minute
													).getTime() / 1000,
											},
										},
								  }
								: trip
						),
					};
				});
			}
		} else {
			setFormData((prev) => ({
				...prev,
				[field]: value,
			}));
		}
	};

	const constructRideModificationParams = (quoteId: string, tripCount: number, tripNo: number) => {
		return {
			quote_id: quoteId,
			trip_count: tripCount,
			charge_trip_no: tripNo,
		};
	};

	const handleSave = async () => {
		if (selectedTab === "ride") {
			const getRideModificationParams = constructRideModificationParams(
				quote_id,
				formData.trips.length,
				formData.trips[0].trip_no
			);
			let quoteIdParams = getRideModificationParams;
			try {
				const response = await useEditRide(quoteIdParams, account, ride?.ride_id || "");
				if (response.status === "success") {
					Notifications.show({
						title: "Success",
						message: response.message,
						color: "green",
					});
					onClose();
					setSelectedRide(null);
				} else {
					Notifications.show({
						title: "Error",
						message: response.message,
						color: "red",
					});
				}
			} catch (error) {
				Notifications.show({
					title: "Error",
					message: "An error occurred while saving the ride changes.",
					color: "red",
				});
			}
		} else {
			const ridePassengerParams = {
				passenger: {
					salutation: formData.salutation,
					first_name: formData.first_name,
					middle_name: formData.middle_name,
					last_name: formData.last_name,
					email: formData.email,
					cell_phones: formData.phone,
					welcome_sign: formData.sign_message,
					customer_apps: [],
					instruction: formData.notes_to_driver,
				},
			};
			try {
				const response = await useEditRidePassenger(ridePassengerParams, ride?.ride_id || "", account);

				if (response.data.message) {
					Notifications.show({
						title: "Success",
						message: response.data.message,
						color: "green",
					});
					onClose();
					setSelectedRide(null);
				} else {
					Notifications.show({
						title: "Error",
						message: response.message || "Failed to update ride passenger",
						color: "red",
					});
				}
			} catch (error) {
				return { status: "error", message: "An error occurred while updating the ride passenger" };
			}
		}
	};

	const constructQuoteParams = () => {
		return {
			vehicle_class_id: formData.vehicle,
			from: {
				lat: formData.trips[0].from.place.address.lat,
				lng: formData.trips[0].from.place.address.lng,
				name: formData.trips[0].from.place.name,
				address: formData.trips[0].from.place.address?.formatted_address
					? formData.trips[0].from.place.address.formatted_address
					: formData.trips[0].from.place.name,
			},
			to: {
				lat: formData.trips[0].to.place.address.lat,
				lng: formData.trips[0].to.place.address.lng,
				name: formData.trips[0].to.place.name,
				address: formData.trips[0].to.place.address?.formatted_address
					? formData.trips[0].to.place.address.formatted_address
					: formData.trips[0].to.place.name,
			},
			time: formData.trips[0].from.time.utc || formData.trips[0].from.time.time_str,
			return_time: formData.trips[1]?.from?.time?.utc || undefined,
		};
	};

	const handleShowNewPrice = async () => {
		setLoadingQuote(true);
		if (formData.trips.length > 0) {
			const getQuoteParams = constructQuoteParams();

			try {
				const response = await useGetRideQuote(getQuoteParams, ride?.ride_id || "", account);
				setLoadingQuote(false);
				setQuoteId(response.data.quote_id);
				setQuoteAmount(response.data.price);
			} catch (error) {
				setLoadingQuote(false);
				Notifications.show({
					title: "Error",
					message: "An error occurred while fetching the new price.",
					color: "red",
				});
			}
		}
	};

	if (!isOpen) return null;

	return (
		<div
			className={`w-full fixed inset-0 bg-gray-800/70 flex ${
				isMobile ? "items-end" : "items-center"
			} justify-center z-50`}
		>
			{pageReady ? (
				<div
					className={`bg-white dark:bg-gray-800 rounded-lg shadow-xl w-[90%] overflow-y-scroll  ${
						!isMobile ? "mx-4 max-w-[960px] max-h-[70%]" : "mt-4 mx-0 w-full"
					}`}
					style={isMobile ? { maxHeight: "80%" } : {}}
				>
					{/* Modal Header */}
					<div className="flex flex-col items-center justify-between p-6 pb-2 border-b border-gray-200 dark:border-gray-700">
						<div className="flex items-center w-full justify-between mb-4">
							<h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t("edit_ride")}</h2>
							<button
								onClick={() => {
									onClose();
									setSelectedRide(null);
								}}
								className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
							>
								<X size={20} />
							</button>
						</div>
						<div className="flex items-center w-full justify-start mb-0 space-x-4">
							<button
								className={`${
									selectedTab === "customer" ? "font-bold border-b-2 border-orange-500 text-orange-500" : ""
								}`}
								onClick={() => handleTabChange("customer")}
							>
								{t("customer_information")}
							</button>
							<button
								className={`${selectedTab === "ride" ? "font-bold border-b-2 border-orange-500 text-orange-500" : ""}`}
								onClick={() => handleTabChange("ride")}
							>
								{t("ride_information")}
							</button>
						</div>
					</div>

					{/* Modal Body */}
					<div className="p-6 space-y-4">
						{selectedTab === "customer" && (
							<div className="space-y-4">
								{/* Salutation */}
								<div className="flex items-center gap-2 flex-wrap">
									<div>
										<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
											{t("salutation")}
										</label>
									</div>
									<div className="flex items-center flex-wrap gap-2">
										<input
											type="radio"
											id="none"
											name="salutation"
											value="None"
											checked={formData.salutation === "None"}
											onChange={() => handleInputChange("salutation", "None")}
											className="accent-orange-500"
										/>
										<label htmlFor="none" className="mr-4 ml-1">
											{tGeneric("none")}
										</label>
										<input
											type="radio"
											id="mr"
											name="salutation"
											value="Mr"
											checked={formData.salutation === "Mr"}
											onChange={() => handleInputChange("salutation", "Mr")}
											className="accent-orange-500"
										/>
										<label htmlFor="mr" className="mr-4 ml-1">
											{tGeneric("mr")}
										</label>
										<input
											type="radio"
											id="mrs"
											name="salutation"
											value="Mrs"
											checked={formData.salutation === "Mrs"}
											onChange={() => handleInputChange("salutation", "Mrs")}
											className="accent-orange-500"
										/>
										<label htmlFor="mrs" className="mr-4 ml-1">
											{tGeneric("mrs")}
										</label>
										<input
											type="radio"
											id="ms"
											name="salutation"
											value="Ms"
											checked={formData.salutation === "Ms"}
											onChange={() => handleInputChange("salutation", "Ms")}
											className="accent-orange-500"
										/>
										<label htmlFor="ms" className="mr-4 ml-1">
											{tGeneric("ms")}
										</label>
										<input
											type="radio"
											id="other"
											name="salutation"
											value="Other"
											checked={formData.salutation === "Other"}
											onChange={() => handleInputChange("salutation", "Other")}
											className="accent-orange-500"
										/>
										<label htmlFor="other" className="mr-4 ml-1">
											{tGeneric("other")}
										</label>
										{formData.salutation === "Other" && (
											<input type="text" className="ml-2 w-20 px-2 py-1 border border-gray-300 rounded-md" />
										)}
									</div>
								</div>
								{/* Names and Email */}
								<div className="flex items-center gap-4 flex-wrap">
									<div className={`min-w-[150px] ${isMobile ? "w-full" : ""}`}>
										<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
											{t("first_name")}
										</label>
										<input
											type="text"
											value={formData.first_name}
											onChange={(e) => handleInputChange("first_name", e.target.value)}
											className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
										/>
									</div>
									<div className={`min-w-[150px] ${isMobile ? "w-full" : ""}`}>
										<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
											{t("middle_name")}
										</label>
										<input
											type="text"
											value={formData.middle_name}
											onChange={(e) => handleInputChange("middle_name", e.target.value)}
											className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
										/>
									</div>
									<div className={`min-w-[150px] ${isMobile ? "w-full" : ""}`}>
										<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
											{t("last_name")}
										</label>
										<input
											type="text"
											value={formData.last_name}
											onChange={(e) => handleInputChange("last_name", e.target.value)}
											className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
										/>
									</div>
									<div className={`min-w-[150px] ${isMobile ? "w-full" : ""}`}>
										<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
											{t("email")}
										</label>
										<input
											type="text"
											value={formData.email}
											onChange={(e) => handleInputChange("email", e.target.value)}
											className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
										/>
									</div>
								</div>

								{/* Phone */}
								<div>
									<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
										{t("phone")}
									</label>
									<div className={`flex flex-row flex-wrap items-start ${isMobile ? "gap-1" : "gap-4"}`}>
										<div className="flex flex-col gap-2 mb-2">
											{formData.phone.map((phoneNumber, index) => (
												<div key={index} className="flex items-center">
													<input
														type="text"
														value={phoneNumber}
														placeholder={t("placeholder_phone")}
														onChange={(e) => {
															const newPhoneNumbers = [...formData.phone];
															newPhoneNumbers[index] = e.target.value;
															setFormData({ ...formData, phone: newPhoneNumbers });
														}}
														className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-l-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
													/>
													<button
														onClick={() => {
															const newPhoneNumbers = formData.phone.filter((_, i) => i !== index);
															setFormData({ ...formData, phone: newPhoneNumbers });
														}}
														className="ml-0 px-4 py-3 bg-gray-300 text-white rounded-r-md hover:bg-orange-600"
													>
														<MdDelete size={20} className="text-gray-700 dark:text-gray-300" />
													</button>
												</div>
											))}
										</div>
										<button
											onClick={() => setFormData({ ...formData, phone: [...formData.phone, ""] })}
											className="ml-0 px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"
										>
											{t("add") + "+"}
										</button>
									</div>
								</div>

								{/* Other apps and Ids */}
								<div>
									<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
										{t("other_apps_ids")}
									</label>
									<div className={`flex flex-row flex-wrap items-start ${isMobile ? "gap-1" : "gap-4"}`}>
										<div className="flex flex-col gap-2 mb-2">
											{formData.accounts.map((account, index) => (
												<div className="space-y-2" key={index}>
													<div key={index} className="flex items-center">
														<input
															type="text"
															value={account.name}
															placeholder={t("placeholder_app_name")}
															onChange={(e) => {
																const newAccounts = [...formData.accounts];
																newAccounts[index].name = e.target.value;
																setFormData({ ...formData, accounts: newAccounts });
															}}
															className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-l-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
														/>
														<button
															onClick={() => {
																const newAccounts = formData.accounts.filter((_, i) => i !== index);
																setFormData({ ...formData, accounts: newAccounts });
															}}
															className="ml-0 px-4 py-3 bg-gray-300 text-white rounded-r-md hover:bg-orange-600"
														>
															<MdDelete size={20} className="text-gray-700 dark:text-gray-300" />
														</button>
													</div>
													<div key={index} className="flex items-center">
														<input
															type="text"
															value={account.id}
															placeholder={t("placeholder_app_account")}
															onChange={(e) => {
																const newAccounts = [...formData.accounts];
																newAccounts[index].id = e.target.value;
																setFormData({ ...formData, accounts: newAccounts });
															}}
															className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
														/>
													</div>
												</div>
											))}
										</div>
										<button
											onClick={() =>
												setFormData({ ...formData, accounts: [...formData.accounts, { name: "", id: "" }] })
											}
											className="ml-0 px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"
										>
											{t("add") + "+"}
										</button>
									</div>
								</div>

								{/* sign message and notes to driver */}
								<div className="w-full flex items-center gap-4 justify-between flex-wrap">
									<div>
										<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
											{t("sign_message")}
										</label>
										<textarea
											rows={4}
											cols={48}
											value={formData.sign_message}
											onChange={(e) => handleInputChange("sign_message", e.target.value)}
											className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-gray-200 dark:bg-gray-700 dark:text-white"
										/>
									</div>
									<div>
										<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
											{t("notes_to_driver")}
										</label>
										<textarea
											rows={4}
											cols={48}
											value={formData.notes_to_driver}
											onChange={(e) => handleInputChange("notes_to_driver", e.target.value)}
											className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
										/>
									</div>
								</div>
							</div>
						)}

						{selectedTab === "ride" && (
							<div className={`space-y-4 ${isMobile ? "space-y-6" : ""}`}>
								{formData.trips.length > 1 && (
									<div>
										{formData.trips.map((trip, index) => (
											<button
												key={index}
												onClick={() => setSelectedTrip(index)}
												className={`${
													selectedTrip === index
														? "bg-orange-500 text-white"
														: "bg-white text-gray-700 dark:bg-gray-700 dark:text-gray-300"
												} px-4 py-2 rounded-md`}
											>
												{t("trip")} {index + 1}
											</button>
										))}
									</div>
								)}
								{/* Pickup Location, Date, Time */}
								{formData.trips[selectedTrip] && (
									<div className="flex items-center gap-6 flex-wrap w-full">
										{/* pick up location */}
										<div className={`${isMobile ? "w-full" : "min-w-[400px]"}`}>
											<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
												{t("pickup_location")}
											</label>
											<LocationDropdown
												inputValue={formData.trips[selectedTrip]?.from?.place?.address?.formatted_address || ""}
												setInputValue={(value) =>
													handleInputChange("trips[" + selectedTrip + "].from.place.address.formatted_address", value)
												}
												setLocationData={(data) =>
													setLocationData(data, "trips[" + selectedTrip + "].from.place.address.formatted_address")
												}
												field="from.place.address.formatted_address"
											/>
											{/* <input
												type="text"
												value={formData.trips[selectedTrip]?.from?.place?.address?.formatted_address || ""}
												onChange={(e) =>
													handleInputChange(
														"trips[" + selectedTrip + "].from.place.address.formatted_address",
														e.target.value
													)
												}
												className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:text-white"
											/> */}
											<div className="h-4"></div>
										</div>
										<div className="flex items-center gap-6 flex-wrap">
											{/* pick up date */}
											<div>
												<div>
													<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
														{t("pickup_date")}
													</label>
													<DateInput
														minDate={new Date()}
														value={formData.trips[selectedTrip].from.time?.date_str || ""}
														onChange={(value) =>
															handleInputChange("trips[" + selectedTrip + "].from.time.date_str", value || "")
														}
													/>
												</div>
												<div className="h-4"></div>
											</div>
											{/* pick up time */}
											<div>
												<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
													{t("pickup_time")}
												</label>
												<div>
													<div>
														<select
															className="border appearance-none px-2 py-1 rounded-md"
															value={formData.trips[selectedTrip].from?.time?.hour || "00"}
															onChange={(e) =>
																handleInputChange("trips[" + selectedTrip + "].from.time.hour", e.target.value)
															}
														>
															{hrs.map((hr) => (
																<option key={hr} value={hr}>
																	{hr}
																</option>
															))}
														</select>
														<span className="mx-2">:</span>
														<select
															className="border appearance-none px-2 py-1 rounded-md"
															value={formData.trips[selectedTrip].from?.time?.minute || "00"}
															onChange={(e) =>
																handleInputChange("trips[" + selectedTrip + "].from.time.minute", e.target.value)
															}
														>
															{mins.map((min) => (
																<option key={min} value={min}>
																	{min}
																</option>
															))}
														</select>
													</div>
													<div className="h-4 flex items-center mt-1">
														<input type="checkbox" className="accent-orange-500 mr-2" />
														<label className="text-sm text-gray-600 dark:text-gray-300">{t("dst")}</label>
													</div>
												</div>
											</div>
										</div>
									</div>
								)}
								{formData.trips[selectedTrip] && (
									<div>
										{/* drop off location */}
										<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
											{t("dropoff_location")}
										</label>
										<LocationDropdown
											inputValue={formData.trips[selectedTrip]?.to?.place?.address?.formatted_address || ""}
											setInputValue={(value) =>
												handleInputChange("trips[" + selectedTrip + "].to.place.address.formatted_address", value)
											}
											setLocationData={(data) =>
												setLocationData(data, "trips[" + selectedTrip + "].to.place.address.formatted_address")
											}
											field="to.place.address.formatted_address"
										/>
									</div>
								)}
								<div className={`min-w-[150px] ${isMobile ? "w-full" : ""}`}>
									{/* vehicle type */}
									<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
										{t("vehicle_type")}
									</label>
									<div className="flex items-center">
										<div
											className={`${
												isMobile ? "max-w-[30%]" : "max-w-[100px]"
											}  bg-gray-200 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-l-md dark:bg-gray-700 dark:text-white`}
										>
											<FaCar size={20} className="inline mr-2" />
											{tGeneric("type")}
										</div>
										<MultiStageDropdown
											list={vehicleClasses}
											classList={`border rounded-r-md px-4 py-2 ${isMobile ? "w-[70%]" : ""}`}
											selectedValue={formData.vehicle}
											setSelectedValue={(value) => setFormData({ ...formData, vehicle: value || "" })}
										/>
									</div>
								</div>
								<div>
									<div></div>
									<button
										onClick={handleShowNewPrice}
										className="px-4 py-2 border border-orange-500 text-orange-500 rounded-md hover:bg-orange-600 hover:text-white transition-colors"
									>
										{loadingQuote ? (
											<Loading />
										) : (
											<div>
												<RiRefreshLine size={20} className="inline mr-2" />
												{quote_amount ? (
													<span className="text-sm text-gray-500">
														{quote_amount.amount.toFixed(2)} {quote_amount.currency}
													</span>
												) : (
													<span className="text-sm text-gray-500">{t("show_new_price")}</span>
												)}
											</div>
										)}
									</button>
								</div>
							</div>
						)}
					</div>

					{/* Modal Footer */}
					<div className="p-6 flex justify-end">
						<button
							onClick={handleSave}
							className="w-[120px] bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
						>
							{tGeneric("save")}
						</button>
					</div>
				</div>
			) : (
				<Loading />
			)}
		</div>
	);
}

"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "../../components/organisms/DashboardLayout";
import { RideFilters } from "../../components/molecules/RideFilters";
import { RideCard } from "../../components/molecules/RideCard";
import {
  LuChevronLeft,
  LuChevronRight,
  LuChevronUp,
  LuChevronDown,
  LuArrowUpAZ,
  LuArrowDownAZ,
} from "react-icons/lu";
import { Divider, Group, Paper, Text, Button } from "@mantine/core";
import { RideListType } from "@/lib/types/ride-filters";
import { useIsMobile } from "@/hooks/use-mobile";
import { useIsLogin } from "@/hooks/use-is-login";
import { useTranslations } from "next-intl";
import { Notifications } from "@mantine/notifications";
import { useGetRides } from "@/hooks/use-rides";
import { EditRideModal } from "@/components/organisms/EditRideModal";
import { callApi } from "@/lib/callApi";
import { useUserGuide } from "@/contexts/UserGuideContext";
import { BsFillInfoCircleFill } from "react-icons/bs";
import loginStore from "@/lib/stores/lib/use-login-store";
import { LoadingModal } from "@/components/organisms/LoadingModal";
import { useGetAllAccountsUsers } from "@/hooks/use-accounts";

export default function RidesPage() {
  const [filteredRides, setFilteredRides] = useState<RideListType[]>([]);
  const [showFilters, setShowFilters] = useState(true);
  const [selectedRide, setSelectedRide] = useState<RideListType | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [offset, setOffset] = useState(0);
  const [searched, setSearched] = useState(false);
  const [ridesFinished, setRidesFinished] = useState(false);
  const [creditInfo, setCreditInfo] = useState<any>(null);
	const [users, setUsers] = useState<{emp_id: number, first_name: string, email: string, phone: string}[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    rideId: "",
    bookingRef: "",
    country: "",
    account: "",
    agent: "",
    passenger: "",
    dateType: "Pickup Date",
    timeType: "UTC Time",
    fromDate: null as Date | null,
    toDate: null as Date | null,
    orderType: "r.from_utc",
    orderValue: "asc",
    rideStatus: {
      pending: false,
      cancelled: false,
      accepted: false,
      unpaid: false,
    },
    serviceTypes: {
      vip: false,
      meetAndGreet: false,
      nonRefundable: false,
      creditRide: false,
      hasComplaint: false,
    },
  });
  const ridesPerPage = 5;

  const startIndex = (currentPage - 1) * ridesPerPage;
  const endIndex = startIndex + ridesPerPage;
  const currentRides = filteredRides.slice(startIndex, endIndex);
  const t = useTranslations("rides");
  const tGeneric = useTranslations("generic");
  const isMobile = useIsMobile();
  const { setPage, setIsUserGuideModalOpen } = useUserGuide();


	useEffect(() => {
		const fetchUsers = async () => {
			const usersResponse = await useGetAllAccountsUsers();
      // filter usersResponse.users, do not allow duplicates
      const uniqueUsers = usersResponse.users.filter((user: {emp_id: number}, index: number, self: {emp_id: number}[]) =>
        index === self.findIndex((t: {emp_id: number}) => t.emp_id === user.emp_id)
      );
			setUsers(uniqueUsers);
		};
		fetchUsers();
	}, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (localStorage.getItem("dashboard_filter")) {
        let dashboard_filter: any = JSON.parse(
          localStorage.getItem("dashboard_filter") ?? ""
        );
        if (dashboard_filter.complaint) {
          filters.serviceTypes.hasComplaint = true;
        }
        if (dashboard_filter.account) {
          filters.account = dashboard_filter.account;
        }
        if (dashboard_filter.status) {
          filters.fromDate = dashboard_filter.startDate;
          filters.toDate = dashboard_filter.endDate;
          if (dashboard_filter.status === "cancel") {
            filters.rideStatus.cancelled = true;
          } else if (dashboard_filter.status === "unpaid") {
            filters.rideStatus.unpaid = true;
          } else if (dashboard_filter.status === "paid") {
            filters.rideStatus.accepted = true;
          }
        }
        handleSearch("search");
        localStorage.removeItem("dashboard_filter");
      }
    }
  }, []);

  const getCreditInfo = async (b2b_id: number) => {
    const creditInfo = await callApi({
      b2b_id: b2b_id,
      sql: 134679859,
      version: "1.1",
    });
    if (creditInfo.cap_amount) {
      setCreditInfo(creditInfo);
    } else {
      setCreditInfo(null);
    }
  };

  const handleInputChange = (key: string, value: any) => {
    if (key === "account") {
      setFilteredRides([]);
      setOffset(0);
      setCurrentPage(1);
      setRidesFinished(false);
      setSearched(false);
    }
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
  };

  useEffect(() => {
    if (selectedRide) {
      setIsEditModalOpen(true);
    }
  }, [selectedRide]);

  useEffect(() => {
    const { partner_id } = loginStore.getState();
    if (partner_id) {
      getCreditInfo(partner_id);
    }
  }, []);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => prev + 1);
    if (
      filteredRides.length <= (currentPage + 1) * ridesPerPage &&
      !ridesFinished
    ) {
      handleSearch("loadMore");
    }
  };

  const combineRides = (rides: RideListType[], rides2: RideListType[]) => {
    const allRides =
      rides[0].ride_id === rides2[rides2.length - 1]?.ride_id
        ? [
            ...rides2.slice(0, -1),
            {
              ...rides2[rides2.length - 1],
              trips: [...rides2[rides2.length - 1].trips, ...rides[0].trips],
            },
            ...rides.slice(1),
          ]
        : [...rides2, ...rides];
    return allRides;
  };

  const manipulateRides = async (type: string) => {
    let rides: RideListType[] = [];
    let tempOffset = offset;
    // Reset offset if it's a new search
    if (type === "search") {
      tempOffset = 0;
      setOffset(tempOffset);
      setRidesFinished(false);
    }
    // Fetch until we have ridesPerPage rides
    while (rides.length < ridesPerPage) {
      const { rides: newRides } = await useGetRides(tempOffset, filters);
      // If less than ridesPerPage rides are returned, we've reached the end
      if (newRides.length === 0) setRidesFinished(true);
      if (newRides.length === 0) break;
      rides = combineRides(newRides, rides);
      tempOffset += ridesPerPage;
      setOffset(tempOffset);
    }
    if (type === "search") {
      setFilteredRides(rides);
    } else {
      // Append new rides for load more
      const allRides =
        rides[0].ride_id === filteredRides[filteredRides.length - 1]?.ride_id
          ? [
              ...filteredRides.slice(0, -1),
              {
                ...filteredRides[filteredRides.length - 1],
                trips: [
                  ...filteredRides[filteredRides.length - 1].trips,
                  ...rides[0].trips,
                ],
              },
              ...rides.slice(1),
            ]
          : [...filteredRides, ...rides];
      setFilteredRides((prev) => [...allRides]);
    }
  };

  const handleSearch = async (type: string) => {
    if (!filters.account) {
      Notifications.show({
        title: "Info",
        message: "Please select an account to search",
        color: "blue",
      });
      return;
    }
    setLoading(true);

    if (type === "search") {
      setCurrentPage(1);
      await manipulateRides("search");
    } else {
      await manipulateRides("loadMore");
    }
    setLoading(false);
    setSearched(true);
  };

  if (!useIsLogin()) {
    return;
  }

  return (
    <DashboardLayout>
      <Paper radius="md" className="p-6 mb-6">
        <div
          className={`flex ${isMobile ? "flex-col" : "flex-row"} ${
            isMobile ? "items-start" : "items-center"
          } justify-between mb-2`}
        >
          <div
            className={`flex flex-row items-center justify-between ${
              isMobile ? "w-full" : ""
            }`}
          >
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              {t("rides")}
              <button
                className="px-3 hover:cursor-pointer"
                onClick={() => {
                  setPage("rides");
                  setIsUserGuideModalOpen(true);
                }}
              >
                <BsFillInfoCircleFill color="var(--brand-primary)" size={18} />
              </button>
            </h2>
            {isMobile && (
              <Button
                mx={0}
                variant="transparent"
                leftSection={
                  showFilters ? (
                    <LuChevronUp size="1rem" />
                  ) : (
                    <LuChevronDown size="1rem" />
                  )
                }
                onClick={() => setShowFilters(!showFilters)}
              ></Button>
            )}
          </div>
          {(!isMobile || (isMobile && showFilters)) && (
            <Group justify="space-between" mb="md">
              {/* {creditInfo && (
                <Group gap="md">
                  {creditInfo.cap_amount > 0 && (
                    <Text size="sm" c="dimmed">
                      {t("credit")}:{" "}
                      <Text span c="orange" fw={500}>
                        {creditInfo.cap_currency}{" "}
                        {creditInfo.cap_amount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </Text>
                    </Text>
                  )}
                  {creditInfo.cap_amount > 0 && (
                    <Divider orientation="vertical" />
                  )}
                  {creditInfo.cap_amount > 0 && (
                    <Text size="sm" c="dimmed">
                      {t("consumed")}:{" "}
                      <Text span c="orange" fw={500}>
                        {creditInfo.cap_currency}{" "}
                        {creditInfo.balance_amount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </Text>
                    </Text>
                  )}
                  {creditInfo.cap_amount > 0 && creditInfo.balance_amount === 0 && (
                    <Text size="sm" c="dimmed">
                      {tGeneric("prepayment")}
                    </Text>
                  )}
                  <Divider orientation="vertical" />
                  <Text size="sm" c="dimmed">
                    {t("available")}:{" "}
                    <Text span c="orange" fw={500}>
                      {creditInfo.cap_currency}{" "}
                      {(
                        creditInfo.cap_amount - creditInfo.balance_amount
                      ).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </Text>
                  </Text>
                </Group>
              )} */}
              {!isMobile && (
                <Button
                  variant="transparent"
                  leftSection={
                    showFilters ? (
                      <LuChevronUp size="1rem" />
                    ) : (
                      <LuChevronDown size="1rem" />
                    )
                  }
                  onClick={() => setShowFilters(!showFilters)}
                ></Button>
              )}
            </Group>
          )}
        </div>
        {(!isMobile || (isMobile && showFilters)) && <Divider my="sm" />}

        {showFilters && (
          <RideFilters
            handleInputChange={handleInputChange}
            filters={filters}
            setFilters={setFilters}
            handleSearch={handleSearch}
          />
        )}
      </Paper>

      {searched && (
        <Paper p="lg" radius="md">
          <div
            className={`flex items-center ${
              isMobile ? "justify-start" : "justify-end"
            } mb-4`}
          >
            <button
              className="m-0 p-2 border-2 rounded-l-md hover:bg-gray-100"
              onClick={() =>
                setFilters({
                  ...filters,
                  orderValue: filters.orderValue === "asc" ? "desc" : "asc",
                })
              }
            >
              {filters.orderValue === "asc" ? (
                <LuArrowUpAZ size="1.5rem" />
              ) : (
                <LuArrowDownAZ size="1.5rem" />
              )}
            </button>
            <select
              className="m-0 border-2 rounded-r-md p-2 appearance-none"
              value={filters.orderType}
              onChange={(e) =>
                setFilters({ ...filters, orderType: e.target.value })
              }
            >
              <option value="r.from_utc">{t("pickup_date")}</option>
              <option value="r.created_at">{t("booking_date")}</option>
            </select>
          </div>
          <div className="space-y-4">
            {currentRides.length > 0 ? (
              <div className="space-y-4">
                {currentRides.map((ride) => (
                  <RideCard
                    setSelectedRide={setSelectedRide}
                    users={users}
                    key={ride.ride_id}
                    ride={ride}
                    filters={filters}
                    creditInfo={creditInfo}
                    setLoading={setLoading}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg
                    className="mx-auto h-12 w-12"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  {t("no_result_found")}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  {t("no_result_match")}
                </p>
                <button className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors">
                  {t("clear_filters")}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-gray-200 dark:border-gray-700 pt-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 px-4 py-2 text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <LuChevronLeft className="h-4 w-4" />
                  {tGeneric("prev")}
                </button>

                <button
                  onClick={handleNextPage}
                  disabled={
                    ridesFinished &&
                    currentPage * ridesPerPage >= filteredRides.length
                  }
                  className="flex items-center gap-1 px-4 py-2 text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  {tGeneric("next")}
                  <LuChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="text-sm text-gray-500">Page {currentPage}</div>
            </div>
          </div>
        </Paper>
      )}
      {/* {loading && (
        <div className="flex items-center justify-center py-12">
          <Loading />
        </div>
      )} */}

      <EditRideModal
        ride={selectedRide}
        account={filters.account}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        setSelectedRide={setSelectedRide}
      />
      <LoadingModal
        isOpen={loading}
      />
    </DashboardLayout>
  );
}

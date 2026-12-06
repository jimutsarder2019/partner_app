"use client";

import {
  Paper,
  Group,
  Text,
  Button,
  Grid,
  Select,
  Checkbox,
  Stack,
  Box,
  Input,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { LuSearch, LuDownload, LuRefreshCw } from "react-icons/lu";
import { Label } from "../ui/label";
import { useIsMobile } from "@/hooks/use-mobile";
import { RideFilters as RideFilterType } from "@/lib/types/ride-filters";
import { AccountDropdown } from "../organisms/AccountDropdown";
import { countries } from "@/data/countries_list";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Notifications } from "@mantine/notifications";
import languageStore from "@/lib/stores/lib/use-language-store";
import "dayjs/locale/ar";
import "dayjs/locale/es";
import "dayjs/locale/fr";
import "dayjs/locale/it";
import "dayjs/locale/ja";
import "dayjs/locale/pt";
import "dayjs/locale/tr";
import "dayjs/locale/vi";
import "dayjs/locale/zh";

interface RideFiltersProps {
  filters: RideFilterType;
  setFilters: (filters: RideFilterType) => void;
  handleSearch: (type: string) => Promise<void>;
  handleInputChange: (key: string, value: any) => void;
}

const TextField = ({
  label,
  placeholder,
  value,
  onChange,
  className,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) => (
  <div className={className}>
    <Label>{label}</Label>
    <Input
      radius="md"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

export function RideFilters({
  filters,
  setFilters,
  handleSearch,
  handleInputChange,
}: RideFiltersProps) {
  const t = useTranslations("rides");
  const tGeneric = useTranslations("generic");
  const isMobile = useIsMobile();
  const { language } = languageStore.getState();
  const [accountDropdownKey, setAccountDropdownKey] = useState(0);

  const handleCheckboxChange = (
    category: string,
    key: string,
    checked: boolean,
  ) => {
    const newFilters = {
      ...filters,
      [category]: {
        ...((filters[category as keyof typeof filters] ?? {}) as object),
        [key]: checked,
      },
    };
    setFilters(newFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      rideId: "",
      bookingRef: "",
      country: "",
      account: "",
      agent: "",
      passenger: "",
      dateType: "Pickup Date",
      timeType: "UTC Time",
      fromDate: null,
      toDate: null,
      rideStatus: {
        pending: false,
        cancelled: false,
        accepted: false,
        unpaid: false,
      },
      orderType: "ride.to_utc",
      orderValue: "asc",
      serviceTypes: {
        vip: false,
        meetAndGreet: false,
        nonRefundable: false,
        creditRide: false,
        hasComplaint: false,
      },
    };
    setFilters(resetFilters);
    setAccountDropdownKey((key) => key + 1);
    Notifications.show({
      title: "Info",
      message: "Filters reset successfully",
      color: "blue",
    });
  };

  const handleDownloadReport = () => {
    Notifications.show({
      title: "Info",
      message: "Report download started",
      color: "blue",
    });
  };

  return (
    <Paper mx={!isMobile ? "lg" : ""} my="lg">
      {/* Credit Information Header */}

      <Box>
        <Stack gap="md">
          {/* First Row */}
          <Grid>
            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <Text size="sm" fw={500} mb="xs">
                {t("account")} <span style={{ color: "red" }}>*</span>
              </Text>
              <AccountDropdown
                key={accountDropdownKey}
                valueType="account"
                width="auto"
                height="36px"
                allowMultiple={true}
                onChange={(value: any): void => {
                  handleInputChange("account", value);
                }}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <TextField
                className="space-y-3"
                label={t("ride_id")}
                placeholder={t("placeholder_ride_id")}
                value={filters.rideId?.toString() ?? ""}
                onChange={(value) => handleInputChange("rideId", value)}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <Select
                radius="md"
                label={t("country")}
                placeholder={t("placeholder_country")}
                value={filters.country}
                onChange={(value) => handleInputChange("country", value)}
                data={[
                  ...countries
                    .filter(
                      (country, index, array) =>
                        array.indexOf(country) === index,
                    )
                    .map((country) => ({
                      value: country.country,
                      label: country.name,
                    })),
                ]}
                clearable
                searchable
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, lg: 3 }}>
              <Text size="sm" fw={500} mb="xs">
                {t("ride_status")}
              </Text>
              <Group gap="md">
                <Stack>
                  <Checkbox
                    label={t("pending")}
                    checked={filters.rideStatus.pending}
                    onChange={(e) =>
                      handleCheckboxChange(
                        "rideStatus",
                        "pending",
                        e.target.checked,
                      )
                    }
                  />
                  <Checkbox
                    label={t("cancelled")}
                    checked={filters.rideStatus.cancelled}
                    onChange={(e) =>
                      handleCheckboxChange(
                        "rideStatus",
                        "cancelled",
                        e.target.checked,
                      )
                    }
                  />
                </Stack>
                <Stack>
                  <Checkbox
                    label={t("accepted")}
                    checked={filters.rideStatus.accepted}
                    onChange={(e) =>
                      handleCheckboxChange(
                        "rideStatus",
                        "accepted",
                        e.target.checked,
                      )
                    }
                  />
                  <Checkbox
                    label={t("unpaid")}
                    checked={filters.rideStatus.unpaid}
                    onChange={(e) =>
                      handleCheckboxChange(
                        "rideStatus",
                        "unpaid",
                        e.target.checked,
                      )
                    }
                  />
                </Stack>
              </Group>
            </Grid.Col>
          </Grid>

          {/* Second Row */}
          <Grid>
            <Grid.Col span={{ base: 12, lg: 6 }}>
              <Text size="sm" fw={500} mb="xs">
                {t("date")}
              </Text>
              <Grid>
                <Grid.Col
                  span={isMobile ? 12 : 3}
                  pr={!isMobile ? "0" : undefined}
                >
                  <Select
                    placeholder={t("placeholder_date_type")}
                    value={filters.dateType}
                    onChange={(value) => handleInputChange("dateType", value)}
                    data={[
                      { value: "Pickup Date", label: t("pickup_date") },
                      { value: "Booking Date", label: t("booking_date") },
                    ]}
                  />
                </Grid.Col>
                <Grid.Col
                  span={isMobile ? 12 : 3}
                  px={!isMobile ? "0" : undefined}
                >
                  <Select
                    placeholder={t("placeholder_time_type")}
                    value={filters.timeType}
                    onChange={(value) => handleInputChange("timeType", value)}
                    data={[
                      { value: "UTC Time", label: t("utc_time") },
                      { value: "Local Time", label: t("local_time") },
                    ]}
                  />
                </Grid.Col>
                <Grid.Col
                  span={isMobile ? 12 : 3}
                  px={!isMobile ? "0" : undefined}
                >
                  <DateInput
                    clearable
                    placeholder={t("placeholder_from_date")}
                    value={filters.fromDate}
                    onChange={(value) => handleInputChange("fromDate", value)}
                    locale={language}
                  />
                </Grid.Col>
                <Grid.Col
                  span={isMobile ? 12 : 3}
                  pl={!isMobile ? "0" : undefined}
                >
                  <DateInput
                    clearable
                    placeholder={t("placeholder_to_date")}
                    value={filters.toDate}
                    onChange={(value) => handleInputChange("toDate", value)}
                    locale={language}
                  />
                </Grid.Col>
              </Grid>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <TextField
                className="space-y-3"
                label={t("booking_ref")}
                placeholder={t("placeholder_booking_ref")}
                value={filters.bookingRef}
                onChange={(value) => handleInputChange("bookingRef", value)}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <TextField
                className="space-y-4"
                label={t("agent")}
                placeholder={t("placeholder_agent")}
                value={filters.agent}
                onChange={(value) => handleInputChange("agent", value)}
              />
            </Grid.Col>
          </Grid>

          {/* Third Row */}
          <Grid>
            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <TextField
                className="space-y-3"
                label={t("passenger")}
                placeholder={t("placeholder_passenger")}
                value={filters.passenger}
                onChange={(value) => handleInputChange("passenger", value)}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, lg: 9 }} mt="xl">
              {/* <Text size="sm" fw={500} mb="xs">
								Service Types
							</Text> */}
              <Group gap="md">
                <Checkbox
                  w={isMobile ? "100%" : "auto"}
                  label={t("vip")}
                  checked={filters.serviceTypes.vip}
                  onChange={(e) =>
                    handleCheckboxChange(
                      "serviceTypes",
                      "vip",
                      e.target.checked,
                    )
                  }
                />
                <Checkbox
                  w={isMobile ? "100%" : "auto"}
                  label={t("meet_and_greet")}
                  checked={filters.serviceTypes.meetAndGreet}
                  onChange={(e) =>
                    handleCheckboxChange(
                      "serviceTypes",
                      "meetAndGreet",
                      e.target.checked,
                    )
                  }
                />
                <Checkbox
                  w={isMobile ? "100%" : "auto"}
                  label={t("non_refundable")}
                  checked={filters.serviceTypes.nonRefundable}
                  onChange={(e) =>
                    handleCheckboxChange(
                      "serviceTypes",
                      "nonRefundable",
                      e.target.checked,
                    )
                  }
                />
                <Checkbox
                  w={isMobile ? "100%" : "auto"}
                  label={t("credit_ride")}
                  checked={filters.serviceTypes.creditRide}
                  onChange={(e) =>
                    handleCheckboxChange(
                      "serviceTypes",
                      "creditRide",
                      e.target.checked,
                    )
                  }
                />
                <Checkbox
                  w={isMobile ? "100%" : "auto"}
                  label={t("has_complaint")}
                  checked={filters.serviceTypes.hasComplaint}
                  onChange={(e) =>
                    handleCheckboxChange(
                      "serviceTypes",
                      "hasComplaint",
                      e.target.checked,
                    )
                  }
                />
              </Group>
            </Grid.Col>
          </Grid>

          {/* Action Buttons */}
          <Group justify="space-between" mt="md">
            <Group
              w={isMobile ? "100%" : "auto"}
              justify={isMobile ? "space-between" : "flex-start"}
            >
              <Button
                w={isMobile ? "45%" : "auto"}
                radius="md"
                leftSection={<LuSearch size="1rem" />}
                onClick={() => handleSearch("search")}
              >
                {tGeneric("search")}
              </Button>
              <Button
                w={isMobile ? "45%" : "auto"}
                variant="outline"
                radius="md"
                leftSection={<LuRefreshCw size="1rem" />}
                onClick={handleReset}
              >
                {tGeneric("reset")}
              </Button>
            </Group>
            <Button
              w={isMobile ? "100%" : "auto"}
              variant="outline"
              radius="md"
              leftSection={<LuDownload size="1rem" />}
              onClick={handleDownloadReport}
            >
              {t("download_report")}
            </Button>
          </Group>
        </Stack>
      </Box>
    </Paper>
  );
}

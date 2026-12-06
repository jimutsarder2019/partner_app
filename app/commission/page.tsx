"use client";

import pageStore from "@/lib/stores/lib/use-page-store";
import { apis } from "@/shared/urls";
import { useState } from "react";
import { ClipLoader } from "react-spinners";
import { MonthYearPicker } from "../../components/molecules/MonthYearPicker";
import { AccountDropdown } from "../../components/organisms/AccountDropdown";
import { DashboardLayout } from "../../components/organisms/DashboardLayout";
import { callApi } from "../../lib/callApi";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslations } from "next-intl";
import { useUserGuide } from "@/contexts/UserGuideContext";
import { BsFillInfoCircleFill } from "react-icons/bs";
import { useIsLogin } from "@/hooks/use-is-login";
import { Notifications } from "@mantine/notifications";

export default function CommissionPage() {
  const t = useTranslations("commission");
  const isMobile = useIsMobile();
  const ses =
    typeof window !== "undefined" ? localStorage.getItem("ses") : null;
  const accessType =
    typeof window !== "undefined" ? localStorage.getItem("access.type") : null;
  const { stage } = pageStore.getState();
  const [activeTab, setActiveTab] = useState<string>("generate");
  const [selectedAccount, setSelectedAccount] = useState<string>("");
  const [reportAccount, setReportAccount] = useState<string>("");
  const [selectedAccountOption, setSelectedAccountOption] =
    useState<string>("");

  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [generatedCommissionData, setGeneratedCommissionData] = useState([]);
  const [selectedDownLoadIndex, setSelectedDownLoadIndex] = useState<
    number | null
  >(null);
  const [totalCommission, setTotalCommission] = useState<string>("");
  const [totalTrips, setTotalTrips] = useState<number>(0);
  const [commissionPeriod, setCommissionPeriod] = useState<string>("");
  const [dispatches, setDispatches] = useState([]);
  const [refreshLoader, setRefreshLoader] = useState(false);
  const [generateLoader, setGenerateLoader] = useState(false);
  const [reportType, setReportType] = useState<string>("estimated");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const { setPage, setIsUserGuideModalOpen } = useUserGuide();

  const handleGenerate = () => {
    if (selectedMonth) {
      const { from_date, to_date } = dateToUTC_Timestamp(selectedMonth);
      if (selectedAccountOption && selectedAccount && from_date && to_date) {
        setGenerateLoader(true);
        setTotalCommission("-");
        setTotalTrips(0);
        setCommissionPeriod("-");
        setDispatches([]);
        setErrorMessage("");
        setReportAccount(selectedAccount);
        generateNewReports({
          agency_id: Number(selectedAccount.split(" - ")[1]),
          fleet_id: Number(selectedAccount.split(" - ")[0]), //fleet_id: 1482,
          from_utc: from_date,
          to_utc: to_date,
          mode: "report",
          regenerate: true,
        });
      } else {
        Notifications.show({
          title: "Info",
          message: "Please select an account",
          color: "red",
        });
      }
    } else {
      Notifications.show({
        title: "Info",
        message: "Please select month",
        color: "red",
      });
    }
  };

  const checkReportType = (targetDateString: string) => {
    const targetDate = new Date(targetDateString);
    const currentDate = new Date();
    targetDate.setDate(1);
    targetDate.setHours(0, 0, 0, 0);
    currentDate.setDate(1);
    currentDate.setHours(0, 0, 0, 0);
    let _type = "";
    if (targetDate.getTime() < currentDate.getTime()) {
      _type = "actual";
    } else if (targetDate.getTime() > currentDate.getTime()) {
      _type = "estimated";
    } else {
      _type = "estimated";
    }
    setReportType(_type);
    return _type;
  };

  const dateToUTC_Timestamp = (dateString: string) => {
    const [year, month]: any = dateString.split("-");
    const from_date = Date.UTC(year, Number(month) - 1, 1) / 1000;
    const to_date = Date.UTC(year, Number(month), 1) / 1000;
    return {
      from_date,
      to_date,
    };
  };

  const generateNewReports = async ({
    fleet_id,
    agency_id,
    from_utc,
    to_utc,
    mode,
    regenerate,
  }: {
    fleet_id: number;
    agency_id: number;
    from_utc: number;
    to_utc: number;
    mode: string;
    regenerate: boolean;
  }) => {
    try {
      let api_main_url = apis[stage].generateCommissionCSVReports;
      let params: any = {
        fleet_id,
        from_utc,
        to_utc,
        mode,
        regenerate,
      };
      if (checkReportType(selectedMonth) == "estimated") {
        params = {
          agency_id,
          from_utc,
          to_utc,
        };
        api_main_url = apis[stage].commissionAgencyReport;
      }
      const _api = `${api_main_url}?ses=${ses}&type=${accessType}`;
      const _generateCommissionData = await callApi(params, false, _api);

      if (_generateCommissionData) {
        setTotalCommission(
          `${_generateCommissionData?.summary?.commission_currency} ${_generateCommissionData?.summary?.commission_balance}`
        );
        setTotalTrips(_generateCommissionData?.dispatches.length);
        setCommissionPeriod(
          _generateCommissionData?.summary?.commission_period
        );
        setDispatches(_generateCommissionData?.dispatches);
        setGenerateLoader(false);
      }
    } catch (error: any) {
      setErrorMessage(error?.errMsg);
      setTotalCommission("-");
      setTotalTrips(0);
      setCommissionPeriod("-");
      setDispatches([]);
      setGenerateLoader(false);
      //TODO::
    }
  };

  const handleRefresh = () => {
    if (selectedAccount) {
      generateCommissionReport();
      setRefreshLoader(true);
    } else {
      Notifications.show({
        title: "Info",
        message: "Please select an account",
        color: "red",
      });
    }
  };

  const handleDownload = (file: string, index: Number) => {
    setSelectedDownLoadIndex(index as number);
    const fileUrl = `${apis[stage].commissionReport}/${Number(
      selectedAccount.split(" - ")[0]
    )}/${file}?ses=${ses}&directory=customer&type=${accessType}`;
    downloadFile(fileUrl).then((success) => {
      if (success) {
        setSelectedDownLoadIndex(null);
      }
    });
  };

  const generateDownLoadText = (_id: number) => {
    return selectedDownLoadIndex === _id ? "Downloading..." : "Download";
  };

  const downloadFile = async (fileUrl: string) => {
    return fetch(fileUrl)
      .then((response) => response.json())
      .then((data) => {
        if (data.file_url) {
          const link = document.createElement("a");
          link.href = data.file_url;
          link.style.display = "none";
          link.download = "filename.csv";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          return true;
        } else {
          setSelectedDownLoadIndex(null);
          Notifications.show({
            title: "Info",
            message: "File URL not found",
            color: "red",
          });
          throw new Error("File URL not found in the response object");
        }
      })
      .catch((error) => {
        setSelectedDownLoadIndex(null);
        Notifications.show({
          title: "Info",
          message: "File URL not found",
          color: "red",
        });
        console.error("An error occurred:", error);
        return false;
      });
  };

  const generateCommissionReport = async () => {
    try {
      const data = await callApi(
				false,
				false,
				`${apis[stage].commission}/${Number(selectedAccount.split(" - ")[0])}?ses=${ses}&directory=customer`,
				"GET"
			);
      if (data.files) {
        setGeneratedCommissionData(data.files);
      } else {
        Notifications.show({
          title: "Info",
          message: "No commission files found!",
          color: "red",
        });
      }
      setRefreshLoader(false);
    } catch (error) {
      //TODO::
      setRefreshLoader(false);
    }
  };

  const extractDate = (inputString: string) => {
    const datePattern = /\d{4}-\d{2}-\d{2}/g;
    const dates = inputString.match(datePattern);
    if (dates && dates.length === 2) {
      const fromDate = dates[0];
      const toDate = dates[1];
      return {
        fromDate,
        toDate,
      };
    } else {
      console.log("Date extraction failed");
      return null;
    }
  };

  if (!useIsLogin()) {
    return;
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold mb-2">
          {t("commission")}
          <button
            className="px-3 hover:cursor-pointer"
            onClick={() => {
              setPage("commission");
              setIsUserGuideModalOpen(true);
            }}
          >
            <BsFillInfoCircleFill color="var(--brand-primary)" size={18} />
          </button>
        </h2>
      </div>
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav
            className={`-mb-px flex space-x-${!isMobile ? `8` : `2 text-xs`}`}
          >
            <button
              onClick={() => setActiveTab("generate")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "generate"
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {t("generate_new_report")}
            </button>
            <button
              onClick={() => setActiveTab("generated")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === "generated"
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {t("generate_new_report_in_csv")}
            </button>
          </nav>
        </div>
      </div>

      {activeTab === "generate" && (
        <>
          {/* Form Section */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <div
              className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${
                !isMobile ? `mb-6` : ``
              }`}
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("account")}
                </label>
                <AccountDropdown
                  valueType="fleet"
                  selectedAccountOption={setSelectedAccountOption}
                  onChange={setSelectedAccount}
                />
              </div>
              <div className="flex">
                <div
                  style={{
                    width: !isMobile ? `100%` : `65%`,
                    marginRight: !isMobile ? `6px` : `10px`,
                  }}
                >
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t("month")}
                  </label>
                  <MonthYearPicker
                    value={selectedMonth}
                    onChange={setSelectedMonth}
                    placeholder={t("select_month")}
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleGenerate}
                    className="flex bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-md transition-colors"
                  >
                    {t("generate")}
                    <ClipLoader
                      color={"#FFFFFF"}
                      loading={generateLoader}
                      size={20}
                      aria-label="Loading Spinner"
                      data-testid="loader"
                    />
                  </button>
                </div>
              </div>
            </div>
            <div
              style={{ color: `#FF0000` }}
              className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-6"
            >
              {errorMessage}
            </div>
          </div>

          {/* Summary Section */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {t("summary")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-gray-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="flex">
                  <p className="text-gray-500">{t("total_commission")}:</p>
                  <p className="font-medium">{totalCommission}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-gray-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V8z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="flex">
                  <p className="text-gray-500">{t("total_trips")}:</p>
                  <p className="font-medium">{totalTrips}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-gray-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="flex">
                  <p className="text-gray-500">{t("commission_period")}:</p>
                  <p className="font-medium">{commissionPeriod}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("account_id")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("account_name")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("ride_id")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("amount")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("commission_amount")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t("commission_percentage")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dispatches.map((dispatch: any, index: number) => {
                    let amount =
                      reportType == "estimated"
                        ? dispatch.amount
                        : dispatch.trip_amount;
                    let percentage =
                      reportType == "estimated"
                        ? dispatch.commission_percentage
                        : dispatch.commission_percent;
                    return (
                      <tr key={dispatch.id ?? index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {reportAccount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {Number(reportAccount?.split(" - ")[1])}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {dispatch.ride_id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {dispatch.currency} {amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {dispatch.commission_currency} {dispatch.commission_amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {percentage}
                        </td>
                      </tr>
                    );
                  })}
                  {dispatches.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center">
                          <div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                            <svg
                              className="w-8 h-8 text-orange-500"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V8z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                          <p className="text-gray-500">
                            {t("no_report_found")}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div
              style={{ display: `none` }}
              className="px-6 py-3 border-t border-gray-200 flex items-center justify-between"
            >
              <button className="text-orange-500 hover:text-orange-600 text-sm font-medium">
                Prev
              </button>
              <span className="text-sm text-gray-500">1/12</span>
              <button className="text-orange-500 hover:text-orange-600 text-sm font-medium">
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {activeTab === "generated" && (
        <>
          <div
            className={`bg-white rounded-lg border border-gray-200 ${
              isMobile ? `p-3` : `p-6`
            } mb-6`}
          >
            <h3
              className={`font-medium ${
                isMobile ? `text-sm text-center` : `text-lg`
              } text-gray-900 mb-4`}
            >
              {t("generated_actual_commission_files")}
            </h3>

            <div className={`${!isMobile ? `flex` : ``} gap-4 mb-6`}>
              <div>
                <AccountDropdown
                  valueType="fleet"
                  onChange={setSelectedAccount}
                />
              </div>
              <button
                onClick={handleRefresh}
                style={{
                  width: isMobile ? `100%` : ``,
                  marginTop: isMobile ? `20px` : ``,
                }}
                className={`${
                  !isMobile ? `flex` : ``
                } bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-md transition-colors`}
              >
                {t("refresh")}
                <ClipLoader
                  color={"#FFFFFF"}
                  loading={refreshLoader}
                  size={20}
                  aria-label="Loading Spinner"
                  data-testid="loader"
                />
              </button>
            </div>
          </div>

          {/* Data Table */}
          {generatedCommissionData.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {t("file_no")}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {t("from_date")}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {t("to_date")}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {t("action")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {generatedCommissionData.map((item: any, index) => {
                      const { fromDate, toDate }: any = extractDate(item);
                      return (
                        <tr key={item.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {index + 1}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {fromDate}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {toDate}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => handleDownload(item, index)}
                              className="inline-flex items-center gap-2 px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                              {generateDownLoadText(index as number)}
                              <svg
                                className="w-4 h-4 text-orange-500"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    <tr></tr>
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div
                style={{ display: `none` }}
                className="px-6 py-3 border-t border-gray-200 flex items-center justify-between"
              >
                <button className="text-orange-500 hover:text-orange-600 text-sm font-medium">
                  Prev
                </button>
                <span className="text-sm text-gray-500">1/12</span>
                <button className="text-orange-500 hover:text-orange-600 text-sm font-medium">
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}

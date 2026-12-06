"use client";

import { useState } from "react";
import { DashboardLayout } from "../../components/organisms/DashboardLayout";
import { LuArrowDownAZ, LuArrowUpAZ, LuSearch } from "react-icons/lu";
import { FaDownload } from "react-icons/fa";
import { Divider, Paper } from "@mantine/core";
import { useGenerateCreditLineReport, useGetCreditLogs } from "@/hooks/use-credit-logs";
import { useTranslations } from "next-intl";
import { useIsMobile } from "@/hooks/use-mobile";
import { UsersDropdown } from "@/components/organisms/UsersDropdown";
import { Notifications } from "@mantine/notifications";
import Loading from "@/shared/components/loading";
import { DateInput } from "@mantine/dates";
import { TextInput } from "@mantine/core";
import languageStore from "@/lib/stores/lib/use-language-store";
import { useUserGuide } from "@/contexts/UserGuideContext";
import { BsFillInfoCircleFill } from "react-icons/bs";
import { useIsLogin } from "@/hooks/use-is-login";
import "dayjs/locale/ar";
import "dayjs/locale/es";
import "dayjs/locale/fr";
import "dayjs/locale/it";
import "dayjs/locale/ja";
import "dayjs/locale/pt";
import "dayjs/locale/tr";
import "dayjs/locale/vi";
import "dayjs/locale/zh";
import dayjs from "dayjs";
import { AccountDropdown } from "@/components/organisms/AccountDropdown";

function normalizeCreditLineDate(value: string | Date | null): string {
	if (value == null) return "";
	if (typeof value === "string") return value;
	return dayjs(value).format("YYYY-MM-DD");
}

export default function CreditLinePage() {
	const [fromDate, setFromDate] = useState(new Date().toISOString().split("T")[0]);
	const [toDate, setToDate] = useState(new Date().toISOString().split("T")[0]);
	const [rideId, setRideId] = useState("");
	const [user, setUser] = useState("");
	const [order, setOrder] = useState("desc");
	const [pageReady, setPageReady] = useState(false);
	const [loading, setLoading] = useState(false);
	const [downloadLoading, setDownloadLoading] = useState(false);
	const [results, setResults] = useState<any[]>([]);
	const t = useTranslations("credit_line_log");
	const tGeneric = useTranslations("generic");
	const [resultFinished, setResultFinished] = useState(false);
	const [currentPage, setCurrentPage] = useState<number>(1);
	const isMobile = useIsMobile();
	const { language } = languageStore.getState();
	const { setPage, setIsUserGuideModalOpen } = useUserGuide();
	const [account, setAccount] = useState("");

	const handleFromDateChange = (value: string | Date | null) => {
		const next = normalizeCreditLineDate(value);
		setFromDate(next);
		if (next && toDate && dayjs(next).isAfter(dayjs(toDate), "day")) {
			setToDate(next);
		}
	};

	const handleToDateChange = (value: string | Date | null) => {
		const next = normalizeCreditLineDate(value);
		setToDate(next);
		if (next && fromDate && dayjs(next).isBefore(dayjs(fromDate), "day")) {
			setFromDate(next);
		}
	};

	const handleSearch = async (page: number) => {
		setLoading(true);
		const filters = {
			sort: order.toLowerCase(),
			tostart: fromDate,
			toend: toDate,
			id_ride: rideId || undefined,
			emp_id: user || undefined,
			order,
			account_id: account ? JSON.parse(account).b2bpartner_id : undefined,
		};

		if (!account) {
			Notifications.show({
				title: tGeneric("error"),
				message: t("account_is_required"),
				color: "red",
			});
			setLoading(false);
			return;
		}

		const result = await useGetCreditLogs(page, filters);
		if (page === 1) {
			setResults(result);
		} else {
			setResults([...results, ...result]);
		}
		if (result.length < 5) {
			setResultFinished(true);
		} else {
			setResultFinished(false);
		}
		setPageReady(true);
		setLoading(false);
	};

	const handlePreviousPage = () => {
		if (currentPage > 1) {
			setCurrentPage(currentPage - 1);
		}
	};

	const handleNextPage = () => {
		if (results.length <= currentPage * 5) {
			handleSearch(currentPage + 1);
		}
		setCurrentPage(currentPage + 1);
	};

	const downloadFromUrl = (url: string, filename: string) => {
		const link = document.createElement("a");
		link.href = url;
		link.download = filename || url.split("/").pop() || "download";
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	const handleDownloadReport = async () => {
		if (!account) {
			Notifications.show({
				title: tGeneric("error"),
				message: t("account_is_required"),
				color: "red",
			});
			return;
		}

		setDownloadLoading(true);
		try {
			const selectedAccount = JSON.parse(account);
			const logs = await useGenerateCreditLineReport({
				account_id: selectedAccount.b2bpartner_id,
				from_date: fromDate,
				to_date: toDate,
				ride_id: rideId,
				user: user,
			});
			if (!logs?.file_url) throw new Error("Report URL is missing");
			downloadFromUrl(logs.file_url, logs.file_name);
			Notifications.show({
				title: tGeneric("success"),
				message: "Credit line log download started",
				color: "green",
			});
		} catch {
			Notifications.show({
				title: tGeneric("error"),
				message: "Unable to download credit line log. Please try again.",
				color: "red",
			});
		} finally {
			setDownloadLoading(false);
		}
	};

	if (!useIsLogin()) {
		return null;
	}

	return (
		<DashboardLayout>
			<Paper p="lg overflow-y-auto">
				<div className="mb-6">
					<h2 className="text-2xl font-semibold mb-2">
						{t("credit_line_log")}
						<button
							className="px-3 hover:cursor-pointer"
							onClick={() => {
								setPage("credit_line_log");
								setIsUserGuideModalOpen(true);
							}}
						>
							<BsFillInfoCircleFill color="var(--brand-primary)" size={18} />
						</button>
					</h2>
				</div>
				<Divider my="sm" />

				{/* Search Filters */}
				<div className={`bg-white rounded-lg ${isMobile ? "py-6" : "p-6"} mb-6`}>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-3">
								{t("account")}
								<span style={{ color: "red" }}> *</span>
							</label>
							<AccountDropdown
								valueType="account"
								onChange={(value) => setAccount(value)}
								get_accounts_credit={"true"}
							/>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-2">{t("from_date")}</label>
							<DateInput
								value={fromDate}
								onChange={handleFromDateChange}
								maxDate={toDate ? dayjs(toDate).toDate() : undefined}
								locale={language}
								className={`w-full py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500`}
							/>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-2">{t("to_date")}</label>
							<DateInput
								value={toDate}
								onChange={handleToDateChange}
								minDate={fromDate ? dayjs(fromDate).toDate() : undefined}
								locale={language}
								className="w-full py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
							/>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
						<div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 ${isMobile && "mb-4"}`}>
							<div>
								<TextInput
									label={t("ride_id")}
									value={rideId}
									styles={{
										label: { marginBottom: "0.7rem" },
									}}
									onChange={(e) => setRideId(e.target.value)}
									placeholder={t("placeholder_ride")}
									className="w-full rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
								/>
							</div>
							<div>
								<label className="block text-sm font-medium text-gray-700 mb-3">{t("user")}</label>
								<UsersDropdown width="100%" height="40px" onChange={(val) => setUser(val)} />
							</div>
						</div>
						<div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] lg:grid-cols-[0.3fr_1.2fr_0.3fr] gap-4">
							<div className={`${isMobile ? "hidden" : "flex"}`}></div>
							<div className={`flex ${isMobile ? "w-full" : "justify-self-end items-end"}`}>
								<button
									onClick={() => {
										handleDownloadReport();
									}}
									disabled={downloadLoading}
									className={`border border-orange-500 text-orange-500 px-4 py-2 rounded-md flex items-center justify-center gap-2 transition-colors h-[40px] text-sm w-full md:w-full lg:w-[200px] ${
										downloadLoading
											? "bg-orange-100 cursor-not-allowed"
											: "hover:bg-orange-500 hover:text-white"
									}`}
								>
									{downloadLoading ? (
										<>
											<svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
												<circle
													className="opacity-25"
													cx="12"
													cy="12"
													r="10"
													stroke="currentColor"
													strokeWidth="4"
												></circle>
												<path
													className="opacity-75"
													fill="currentColor"
													d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
												></path>
											</svg>
											{tGeneric("loading")}
										</>
									) : (
										<>
											<FaDownload className="w-4 h-4" />
											{tGeneric("download_report")}
										</>
									)}
								</button>
							</div>
							<div className={`flex ${isMobile ? "w-full" : "justify-self-end items-end"}`}>
								<button
									onClick={() => {
										handleSearch(1);
										setCurrentPage(1);
									}}
									className={`bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-md flex items-center justify-center gap-2 transition-colors h-[40px] w-full md:w-full lg:w-[106px]`}
								>
									<LuSearch className="w-4 h-4" />
									{tGeneric("search")}
								</button>
							</div>
						</div>
					</div>
				</div>
				{loading && <Loading />}

				{/* Data Table */}
				{!loading && pageReady && (
					<div className="rounded-lg border border-gray-200">
						<div className="overflow-x-auto">
							<table className="w-full table-auto mb-4">
								<thead className="bg-gray-100 border-b border-gray-200">
									<tr>
										<th rowSpan={2} className="px-6 py-3 text-left text-xs font-medium text-gray-500">
											{t("account_id")}
										</th>
										<th rowSpan={2} className="px-6 py-3 text-left text-xs font-medium text-gray-500">
											{t("account_name")}
										</th>
										<th rowSpan={2} className="px-6 py-3 text-left text-xs font-medium text-gray-500">
											{t("ride_id")}
										</th>
										<th rowSpan={2} className="px-6 py-3 text-left text-xs font-medium text-gray-500">
											{t("booked_by")}
										</th>
										<th rowSpan={2} className="px-6 py-3 text-left text-xs font-medium text-gray-500">
											{t("consumed")}
										</th>
										<th
											colSpan={2}
											className="px-6 py-3 text-left text-xs font-medium text-gray-500 border-2 border-gray-200"
										>
											{t("total_consumed_credit")}
										</th>
										<th rowSpan={2} colSpan={2} className="px-6 py-3 text-left text-xs font-medium text-gray-500">
											<div className="flex" onClick={() => setOrder(order === "desc" ? "asc" : "desc")}>
												{t("created_at")}
												{order === "desc" ? <LuArrowDownAZ className="w-4 h-4" /> : <LuArrowUpAZ className="w-4 h-4" />}
												<span className="text-xs font-medium text-orange-500">
													{order === "desc" ? tGeneric("desc") : tGeneric("asc")}
												</span>
											</div>
										</th>
									</tr>
									<tr className="bg-gray-100">
										<th className="px-6 py-2 text-xs font-light text-center border-2 border-gray-200">{t("before")}</th>
										<th className="px-6 py-2 text-xs font-light text-center border-2 border-gray-200">{t("after")}</th>
									</tr>
								</thead>
								<tbody>
									{results.length === 0 && (
										<tr>
											<td colSpan={9} className="px-6 py-16 text-center">
												<div className="flex flex-col items-center">
													<div className="w-16 h-16 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
														<svg className="w-8 h-8 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
															<path
																fillRule="evenodd"
																d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h12a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V8z"
																clipRule="evenodd"
															/>
														</svg>
													</div>
													<p className="text-gray-500">{tGeneric("no_result_found")}</p>
												</div>
											</td>
										</tr>
									)}
									{results && results.length > 0 && (
										<>
											{results.slice((currentPage - 1) * 5, currentPage * 5).map((item) => (
												<tr key={item.id} className="even:bg-gray-100">
													<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.account_id}</td>
													<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.name}</td>
													<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.ride_id}</td>
													<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.email}</td>
													<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
														{item.dis_cur} {item.dispatch_amt}
													</td>
													<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
														{item.cap_cur} {item.balance_before}
													</td>
													<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
														{item.cap_cur} {item.balance_after}
													</td>
													<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.inserted}</td>
												</tr>
											))}
										</>
									)}
								</tbody>
							</table>
						</div>

						{/* Pagination */}
						<div className="px-6 py-3 border-t border-gray-200 flex items-center justify-between">
							<button
								disabled={currentPage === 1}
								className="text-orange-500 hover:text-orange-600 text-sm font-medium disabled:opacity-50"
								onClick={handlePreviousPage}
							>
								{tGeneric("previous")}
							</button>
							<span className="text-sm text-gray-500">
								{tGeneric("page")} {currentPage}
							</span>
							<button
								disabled={resultFinished && results.length <= currentPage * 5}
								className="text-orange-500 hover:text-orange-600 text-sm font-medium disabled:opacity-50"
								onClick={handleNextPage}
							>
								{tGeneric("next")}
							</button>
						</div>
					</div>
				)}
			</Paper>
		</DashboardLayout>
	);
}

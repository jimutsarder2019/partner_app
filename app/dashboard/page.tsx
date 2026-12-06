"use client";

import { useState, useEffect } from "react";
import { ProtectedRoute } from "../../components/organisms/ProtectedRoute";
import { DashboardLayout } from "../../components/organisms/DashboardLayout";
import { EnhancedStatCard } from "../../components/molecules/EnhancedStatCard";
import { DateSelector } from "../../components/molecules/DateSelector";
import { RidesChart } from "../../components/organisms/RidesChart";
import { ComplaintSection } from "../../components/organisms/ComplaintSection";
import { AccountDropdown } from "../../components/organisms/AccountDropdown";
import { DashboardCreditCard } from "../../components/molecules/DashboardCreditCard";
import { CheckCircle, Dock, LaptopMinimal } from "lucide-react";
import { callApi } from "../../lib/callApi";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslations } from "next-intl";
import classes from "../../app/dashboard/dashboard.module.css";
import { useUserGuide } from "@/contexts/UserGuideContext";
import { BsFillInfoCircleFill } from "react-icons/bs";
import { useIsLogin } from "@/hooks/use-is-login";
import loginStore from "@/lib/stores/lib/use-login-store";
import { getUsdRateMap, convertToUsd } from "@/lib/currency";
import { hasComplaint } from "@/lib/complaints";
import { useGetAllAccounts } from "@/hooks/use-accounts";

export default function DashboardPage() {
	const t = useTranslations("dashboard");
	const isMobile = useIsMobile();
	const [account, setAccount] = useState<string[]>([]);
	const [accountIds, setAccountIds] = useState<number[]>([]);
	const [parentAccount, setParentAccount] = useState<any>(null);
	const [currency, setCurrency] = useState<string>("USD");
	const [complaintCount, setComplaintCount] = useState<number>(0);
	const [complaintRate, setComplaintRate] = useState<number>(0);
	const [paidRidesCount, setPaidRidesCount] = useState<number>(0);
	const [unpaidRidesCount, setUnpaidRidesCount] = useState<number>(0);
	const [cancelRidesCount, setCancelRidesCount] = useState<number>(0);
	const [paidRidesAmount, setPaidRidesAmount] = useState<number>(0);
	const [unpaidRidesAmount, setunpaidRidesAmount] = useState<number>(0);
	const [showCreditInfo, setShowCreditInfo] = useState<boolean>(false);
	const [defaultDateRange, setDefaultDateRange] = useState<string>("");
	const [dateRange, setDateRange] = useState<string>("");

	const [ridesChartData, setRidesChartData] = useState([]);
	const { setPage, setIsUserGuideModalOpen } = useUserGuide();

	const { partner_id } = loginStore.getState();

	useEffect(() => {
		if (!dateRange) {
			initDefaultDates();
		}
		if (account && account.length > 0) {
			const startDateEndDate = dateRange ? dateRange.split(" ") : defaultDateRange.split(" ");
			const startDate = startDateEndDate?.[0];
			const endDate = startDateEndDate?.[1];
			const startDateUtc = Math.floor(new Date(startDate).getTime() / 1000);
			// Include the entire end day: advance from 00:00:00 to 23:59:59 (86399s),
			// otherwise the last day's rides would be excluded from the range.
			const endDateUtc = Math.floor(new Date(endDate).getTime() / 1000) + 86399;

			let dashboardFilter: any = {
				accountIds: accountIds,
				account: account,
				startDate: startDate,
				endDate: endDate,
			};
			localStorage.setItem("dashboard_filter", JSON.stringify(dashboardFilter));
			getDashboardRidesData({
				sql: 134679415,
				version: "1.4",
				from_utc_start: startDateUtc,
				from_utc_end: endDateUtc,
				from_time_str_start: startDate,
				from_time_str_end: endDate,
				subpartner_ids: accountIds, //subpartner: 320,
				partner_id: 33,
				partner_cn_id: 2661,
				b2bpartner_id: partner_id,
			});
		}
	}, [account, dateRange]);

	useEffect(() => {
		const getAccounts = async () => {
			const accounts = await useGetAllAccounts();
			const parentAccount = accounts.accounts.filter((item: any) => item.b2bpartner_id === partner_id)[0];
			setParentAccount(parentAccount);
		};
		getAccounts();
	}, []);

	const getDashboardRidesData = async ({
		sql,
		version,
		from_utc_start,
		from_utc_end,
		from_time_str_start,
		from_time_str_end,
		subpartner_ids,
		partner_id,
		partner_cn_id,
		b2bpartner_id,
	}: {
		sql: number;
		version: string;
		from_utc_start: number;
		from_utc_end: number;
		from_time_str_start: string;
		from_time_str_end: string;
		subpartner_ids: number[];
		partner_id: number;
		partner_cn_id: number;
		b2bpartner_id: number;
	}) => {
		try {
			const params = {
				sql,
				version,
				from_utc_start,
				from_utc_end,
				from_time_str_start,
				from_time_str_end,
				subpartner_ids,
				partner_id,
				partner_cn_id,
				b2bpartner_id,
			};
			const data = await callApi(params);

			setPaidRidesCount(0);
			setCancelRidesCount(0);
			setUnpaidRidesCount(0);
			setPaidRidesAmount(0);
			setunpaidRidesAmount(0);
			setComplaintCount(0);
			setComplaintRate(0);
			setRidesChartData([]);

			if (data.results && data.results.length) {
				const dashboardRidesData = data.results;
				// Build USD rate map for all non-USD currencies present in the data.
				const rateMap = await getUsdRateMap(dashboardRidesData);
				const _complaintCount = dashboardRidesData?.filter((pr: any) => hasComplaint(pr.complaint)).length;
				setComplaintCount(_complaintCount);
				setComplaintRate((_complaintCount / dashboardRidesData.length) * 100);

				const paidRidesStat = dashboardRidesData.filter((agg: any) => agg.stat === 134610945 || agg.stat === 134610947);
				const cancelledRidesStat = dashboardRidesData.filter((agg: any) => agg.stat === 134610949);
				const unpaidRidesStat = dashboardRidesData.filter((agg: any) => agg.stat === 134610950);

				setPaidRidesCount(paidRidesStat.length);
				setCancelRidesCount(cancelledRidesStat.length);
				setUnpaidRidesCount(unpaidRidesStat.length);

				setPaidRidesAmount(
					formatNumber(
						paidRidesStat.reduce((sum: number, ride: any) => sum + convertToUsd(ride, rateMap), 0),
						2,
					),
				);
				setunpaidRidesAmount(
					formatNumber(
						unpaidRidesStat.reduce((sum: number, ride: any) => sum + convertToUsd(ride, rateMap), 0),
						2,
					),
				);

				const dateList = getDateListBetweenTwoDates(params.from_time_str_start, params.from_time_str_end);

				const _data: any = [];

				dateList.forEach((date) => {
					const _filter = paidRidesStat.filter((d: any) => d.from_time_str === date);
					let am = _filter.reduce((sum: number, ride: any) => sum + convertToUsd(ride, rateMap), 0);
					_data.push({
						day: date,
						rides: _filter.length,
						amount: am,
					});
				});
				setRidesChartData(_data);
			}
		} catch (error) {
			//TODO::
		}
	};

	const selectAccount = (account: [string] | null) => {
		setAccount(account || []);
		setAccountIds(account?.map((item: any) => JSON.parse(item)?.id) || []);
	};

	const formatNumber = (num: any, decimal: number = 0) => {
		return num.toLocaleString("en-US", {
			minimumFractionDigits: decimal,
			maximumFractionDigits: decimal,
		});
	};

	const getDateListBetweenTwoDates = (_startDate: string, _endDate: string) => {
		let listDate = [];
		let dateMove = new Date(_startDate);
		let strDate = dateMove.toISOString().slice(0, 10);
		// Inclusive of the end date so a single-day range (start === end) still
		// yields one entry rather than an empty list.
		while (strDate <= _endDate) {
			listDate.push(strDate);
			dateMove.setDate(dateMove.getDate() + 1);
			strDate = dateMove.toISOString().slice(0, 10);
		}
		return listDate;
	};

	const initDefaultDates = () => {
		const currentDate: Date = new Date();
		const pastDate: Date = new Date(currentDate);
		pastDate.setDate(currentDate.getDate() - 7);
		setDefaultDateRange?.(`${dateFormat(pastDate)} ${dateFormat(currentDate)}`);
	};

	const dateFormat = (date: Date) => {
		const getMonth = date.getMonth() + 1;
		const _month = getMonth < 10 ? `0${getMonth}` : getMonth;
		const _day = date.getDate() < 10 ? `0${date.getDate()}` : date.getDate();
		return `${date.getFullYear()}-${_month}-${_day}`;
	};

	if (!useIsLogin()) {
		return;
	}

	return (
		<ProtectedRoute>
			<DashboardLayout>
				<div className="mb-6">
					<h2 className="text-2xl font-semibold mb-2">
						{t("dashboard")}
						<button
							className="px-3 hover:cursor-pointer"
							onClick={() => {
								setPage("dashboard");
								setIsUserGuideModalOpen(true);
							}}
						>
							<BsFillInfoCircleFill color="var(--brand-primary)" size={18} />
						</button>
					</h2>
				</div>
				<div
					className={isMobile ? `flex-1` : `flex gap-4 items-center justify-between w-full flex-wrap mb-6`}
					style={{ position: `relative` }}
				>
					<div className="space-y-6">
						<AccountDropdown
							valueType="account"
							onChange={selectAccount}
							allowMultiple={true}
							allowSubsidiaries={true}
						/>
					</div>
					<div style={{ right: `0` }} className="space-y-6">
						<DateSelector setDateRange={setDateRange} />
					</div>
				</div>
				<div
					style={{ marginTop: isMobile ? `23px` : `20px` }}
					className={`grid grid-cols-${isMobile ? `2` : `1`} md:grid-cols-2 lg:grid-cols-${showCreditInfo ? `4` : `3`} gap-4 mb-8`}
				>
					<EnhancedStatCard
						title={t("paid_rides")}
						value={paidRidesCount}
						icon={<LaptopMinimal size={20} style={{ color: "#000000" }} />}
						change={`${currency} ${paidRidesAmount}`}
						type="paid"
						badge=""
					/>
					<EnhancedStatCard
						title={t("unpaid_rides")}
						value={unpaidRidesCount}
						icon={<Dock size={20} style={{ color: "#ff8c1a" }} />}
						change={`${currency} ${unpaidRidesAmount}`}
						type="unpaid"
						badge={t("pay")}
					/>
					<EnhancedStatCard
						title={t("cancelled_rides")}
						value={cancelRidesCount}
						icon={<CheckCircle size={20} />}
						change=""
						type="cancel"
						badge=""
					/>

					<DashboardCreditCard
						account={account}
						accountIds={accountIds}
						parentAccount={parentAccount}
						setShowCreditInfo={setShowCreditInfo}
						showCreditInfo={showCreditInfo}
					/>
				</div>

				<div className="space-y-6 bg-white">
					<RidesChart ridesChartData={ridesChartData as []} currency={currency} />
				</div>
				<div className="space-y-6 bg-white mt-6">
					<ComplaintSection count={complaintCount} rate={formatNumber(complaintRate)} />
				</div>
			</DashboardLayout>
		</ProtectedRoute>
	);
}

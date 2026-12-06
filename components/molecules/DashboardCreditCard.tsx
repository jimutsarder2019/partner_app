import { useState, useEffect } from "react";
import { callApi } from "@/lib/callApi";
import { useIsMobile } from "@/hooks/use-mobile";
import classes from "../../app/dashboard/dashboard.module.css";
import { useTranslations } from "next-intl";

export const DashboardCreditCard = ({
	account,
	accountIds,
	parentAccount,
  setShowCreditInfo,
  showCreditInfo,
}: {
	account: string[];
	accountIds: number[];
	parentAccount: any;
  setShowCreditInfo: (showCreditInfo: boolean) => void;
  showCreditInfo: boolean;
}) => {
	const [availableAmount, setAvailableAmount] = useState<string>("");
	const [capAmount, setCapAmount] = useState<string>("");
	const [balanceAmount, setBalanceAmount] = useState<string>("");
	const [isPrepayment, setIsPrepayment] = useState(false);
	const [creditInfo, setCreditInfo] = useState<any>(null);
	const [myUsageAmount, setMyUsageAmount] = useState<string>("");
	const [sharedAvailableAmount, setSharedAvailableAmount] = useState<string>("");
	const [is_shared, setIsShared] = useState(false);
	const isMobile = useIsMobile();
	const t = useTranslations("dashboard");

	const getDashboardPricingData = async ({
		sql,
		version,
		parent_fleet_id,
	}: {
		sql: number;
		version: string;
		parent_fleet_id: number;
	}) => {
		try {
			const params = {
				sql,
				version,
				parent_fleet_id,
			};
			const _priceData = await callApi(params);
			setCreditInfo(_priceData.results);
		} catch (error) {
			//TODO::
		}
	};

	useEffect(() => {
		if (parentAccount) {
			console.log("parentAccount", parentAccount);
			getDashboardPricingData({
				sql: 134679414,
				version: "1.1",
				parent_fleet_id: parentAccount.fleet_id,
			});
		}
	}, [parentAccount]);

	useEffect(() => {
		if (creditInfo && accountIds.length === 1) {
			let _account = JSON.parse(account[0]);
			let accountCredit = creditInfo.find((acc: any) => acc.b2b_id === _account.b2bpartner_id);
			if (accountCredit && accountCredit.is_prepayment) {
				setShowCreditInfo(true);
				setIsShared(false);
				setIsPrepayment(accountCredit.is_prepayment);
				setAvailableAmount(
					accountCredit.cap_currency +
						" " +
						(accountCredit.cap_amount - accountCredit.balance_amount).toLocaleString(undefined, {
							minimumFractionDigits: 2,
							maximumFractionDigits: 2,
						}),
				);
			} else if (accountCredit && accountCredit.cap_amount > 0 && accountCredit.cap_owner === _account.b2bpartner_id) {
				setShowCreditInfo(true);
				setIsPrepayment(false);
				setIsShared(false);
				setCapAmount(
					accountCredit.cap_currency +
						" " +
						accountCredit.cap_amount.toLocaleString(undefined, {
							minimumFractionDigits: 2,
							maximumFractionDigits: 2,
						}),
				);
				setBalanceAmount(
					accountCredit.balance_currency +
						" " +
						accountCredit.balance_amount.toLocaleString(undefined, {
							minimumFractionDigits: 2,
							maximumFractionDigits: 2,
						}),
				);
				const totalBalance = creditInfo
					.filter((acc: any) => acc.cap_owner === _account.b2bpartner_id)
					.reduce((acc: any, curr: any) => acc + curr.balance_amount, 0);
				setAvailableAmount(
					accountCredit.cap_currency +
						" " +
						(accountCredit.cap_amount - totalBalance).toLocaleString(undefined, {
							minimumFractionDigits: 2,
							maximumFractionDigits: 2,
						}),
				);
			} else if (accountCredit && accountCredit.cap_amount > 0 && accountCredit.cap_owner !== _account.b2bpartner_id) {
				setShowCreditInfo(true);
				setIsPrepayment(false);
				setIsShared(true);
				setCapAmount(
					accountCredit.cap_currency +
						" " +
						accountCredit.cap_amount.toLocaleString(undefined, {
							minimumFractionDigits: 2,
							maximumFractionDigits: 2,
						}),
				);
				setMyUsageAmount(
					accountCredit.balance_currency +
						" " +
						accountCredit.balance_amount.toLocaleString(undefined, {
							minimumFractionDigits: 2,
							maximumFractionDigits: 2,
						}),
				);
				const totalBalance = creditInfo
					.filter((acc: any) => acc.cap_owner === parentAccount.b2bpartner_id)
					.reduce((acc: any, curr: any) => acc + curr.balance_amount, 0);
				setSharedAvailableAmount(
					accountCredit.cap_currency +
						" " +
						(accountCredit.cap_amount - totalBalance).toLocaleString(undefined, {
							minimumFractionDigits: 2,
							maximumFractionDigits: 2,
						}),
				);
			} else {
				setShowCreditInfo(false);
				setIsPrepayment(false);
				setIsShared(false);
				setCapAmount("");
				setBalanceAmount("");
				setMyUsageAmount("");
				setSharedAvailableAmount("");
			}
		} else {
			setShowCreditInfo(false);
			setIsPrepayment(false);
			setIsShared(false);
			setCapAmount("");
			setBalanceAmount("");
			setMyUsageAmount("");
			setSharedAvailableAmount("");
		}
	}, [account, parentAccount]);

	return (
		<>
			{showCreditInfo && (
				<div
					className={`bg-white text-sm rounded-lg p-3 shadow-sm border border-gray-100 ${
						isMobile ? classes.accountsCard : ""
					}`}
				>
					{isPrepayment && (
						<div style={{ color: `#ff8c1a`, fontWeight: `600` }} className="flex items-center justify-between mb-1">
							<span>Prepayment Account</span>
							<span></span>
						</div>
					)}

					{!isPrepayment && (
						<div style={{ color: `#000000`, fontWeight: `600` }} className="flex items-center justify-between mb-1">
							<span>{t("credit")}</span>
							<span>{capAmount}</span>
						</div>
					)}

					{!isPrepayment && !is_shared && (
						<div style={{ color: `#FF0000`, fontWeight: `600` }} className="flex items-center justify-between mb-1">
							<span>{t("consumed")}</span>
							<span>{balanceAmount}</span>
						</div>
					)}

					{!isPrepayment && is_shared && (
						<div style={{ color: `#FF0000`, fontWeight: `600` }} className="flex items-center justify-between mb-1">
							<span>{t("my_usage")}</span>
							<span>{myUsageAmount}</span>
						</div>
					)}

					{!is_shared && (
						<div
							style={{ color: `#008002`, fontWeight: `600` }}
							className={`flex items-center justify-between mb-1 ${!isPrepayment ? "" : "mt-8"}`}
						>
							<span>{t("available")}</span>
							<span>{availableAmount}</span>
						</div>
					)}

					{is_shared && (
						<div
							style={{ color: `#008002`, fontWeight: `600` }}
							className={`flex items-center justify-between mb-1 ${!isPrepayment ? "" : "mt-8"}`}
						>
							<span>{t("shared_available")}</span>
							<span>{sharedAvailableAmount}</span>
						</div>
					)}
				</div>
			)}
			{!showCreditInfo && <></>}
		</>
	);
};

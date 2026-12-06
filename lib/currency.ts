import pageStore from "@/lib/stores/lib/use-page-store";
import { apis } from "@/shared/urls";

// Fetch USD conversion rate once per unique non-USD currency and return a map
// keyed by the original currency code.
export const getUsdRateMap = async (rides: any[]) => {
	const { stage } = pageStore.getState();
	const uniqueCurrencies = Array.from(
		new Set(
			rides
				.map((ride: any) => ride.currency)
				.filter((cur: string) => cur && cur.toUpperCase() !== "USD"),
		),
	);
	const rateMap: Record<string, number> = {};
	await Promise.all(
		uniqueCurrencies.map(async (cur: any) => {
			try {
				const res = await fetch(
					`${apis[stage].curExchRates}?from_cur=${cur}&to_cur=USD`,
				);
				const data = await res.json();
				rateMap[cur] = data?.exch_rates?.[0]?.amount ?? 1;
			} catch (error) {
				rateMap[cur] = 1; // fallback: keep original amount if rate lookup fails
			}
		}),
	);
	return rateMap;
};

// Convert a ride's amount to USD; leaves USD (or unknown currency) untouched.
export const convertToUsd = (ride: any, rateMap: Record<string, number>) => {
	if (!ride.currency || ride.currency.toUpperCase() === "USD") {
		return ride.amount;
	}
	return ride.amount * (rateMap[ride.currency] ?? 1);
};

// Format an amount for display with a currency prefix, e.g. "USD 1,234.56".
export const formatAmount = (currency: string, value: number | string) =>
	`${currency} ${Number(value).toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	})}`;

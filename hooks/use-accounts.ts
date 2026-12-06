import { callApi } from "@/lib/callApi";
import loginStore from "@/lib/stores/lib/use-login-store";
import { B2BAccount, Role, User } from "@/lib/types/users";

// The users API returns `roles` as a JSON string whose entries nest their own
// `b2baccounts`. Normalize each user so consumers get a parsed `roles` array and
// a de-duplicated, flattened top-level `b2baccounts` list.
const normalizeUser = (user: any): User => {
	let roles: Role[] = [];
	try {
		const parsed =
			typeof user?.roles === "string" ? JSON.parse(user.roles) : user?.roles;
		if (Array.isArray(parsed)) roles = parsed;
	} catch {
		roles = [];
	}

	const accountsById = new Map<number, B2BAccount>();
	roles.forEach((role) => {
		(role?.b2baccounts || []).forEach((account) => {
			if (account && !accountsById.has(account.id)) {
				accountsById.set(account.id, account);
			}
		});
	});

	return { ...user, roles, b2baccounts: Array.from(accountsById.values()) };
};

export const useGetAccounts = async (pageNumber: number) => {
	const { partner_id, partner_type } = loginStore.getState();

	const pageLength = 5;

	const getAccounts = async (startIndex: number) => {
		const response = await callApi({
			id: partner_id,
			pp_type: partner_type,
			rows_to_fetch: pageLength,
			sql: 134679858,
			version: "1.1",
			startIndex: startIndex || 0,
		});
		const data = response.results || [];

		if (data.length === 1 && data[0].message === "ACCESS DENIED") return [];

		data?.forEach((account: any) => {
			account.feature_json = account.features_json;
			account.account_config_type = account.api_key === "true" ? "API Account" : "Non-API Account";
			account.badges = [];

			if (account.wl_website === "true") account.badges.push("White-Label Website");
			// if (account.credit_account === "true") account.badges.push("Credit Account");
			if (account.sub_partners_count > 0) account.badges.push("Sub-accounts");

			account.unified_id = `${account.id}${account.account_type.toLowerCase().slice(0, 2)}${account.b2bpartner_id}`;

			const features = JSON.parse(account.features_json) || [];

			features.forEach((feature: any) => {
				if (feature && feature.key === 141032915 && feature.value === 1 && account.wl_website !== "true")
					account.badges.push("White-Label Website");
				// if (feature && feature.key === 141032913 && feature.value === 1 && account.credit_account !== "true")
				// 	account.badges.push("Credit Account");
				if (
					feature &&
					feature.key === 141032914 &&
					feature.value === 1 &&
					(account.sub_partners_count === 0 || !account.sub_partners_count)
				)
					account.badges.push("Sub Accounts");
				if (feature && feature.key === 141032918 && feature.value === 1) account.badges.push("Uses Credit");
			});

			let pricingJSON = account.pricing_json ? JSON.parse(account.pricing_json) : null;
			let discountPercentage = Math.round((3500 - 100 * pricingJSON?.percent) / 135);

			account.pricing_info =
				pricingJSON?.fallback && discountPercentage === 0
					? "As shown on elifelimo.com"
					: discountPercentage
						? `${discountPercentage}% off the listed price at elifelimo.com`
						: "As shown on elifelimo.com";

			let parseCommission = account.commission_json ? JSON.parse(account.commission_json) : {};
			account.commission_structure_base = parseCommission.base == "" ? "-" : parseCommission.base;

			let parseCommissionTiers = parseCommission.tiers;
			let commission_tiers: {
				start: number | string;
				end: number | string;
				percent: number | string;
			}[] = [];
			parseCommissionTiers?.map((commissionTier: { start: number; percent: number }, index: number) => {
				commission_tiers.push({
					start: commissionTier.start == undefined ? "-" : commissionTier.start,
					end: parseCommissionTiers[index + 1]?.start - 1 || "-",
					percent: commissionTier.percent == undefined ? "-" : commissionTier.percent,
				});
			});
			account.commission_structure_tiers = commission_tiers;
		});
		return data || [];
	};

	const getAccountsCount = async () => {
		const response = await callApi({
			id: partner_id,
			pp_type: partner_type,
			sql: 134679760,
			version: "1.0",
		});
		return response.count || 0;
	};

	const accountsCount = await getAccountsCount();
	const totalPages = Math.ceil(accountsCount / pageLength);
	const accounts = await getAccounts((pageNumber - 1) * pageLength);

	return {
		accounts,
		totalPages,
	};
};

export const useGetAllAccounts = async () => {
	const { partner_id, partner_type, setUnifiedId } = loginStore.getState();

	const getAllAccounts = async () => {
		const response = await callApi({
			id: partner_id,
			sql: 134679819,
			pp_type: partner_type,
			version: "1.6",
		});
		const data = response.results || [];
		console.log(data);
		data?.forEach((account: any) => {
			const features = JSON.parse(account.features_json) || [];

			account.unified_id = `${account.id}${account.account_type.toLowerCase().slice(0, 2)}${account.b2bpartner_id}`;
			if (account.b2bpartner_id === partner_id) {
				setUnifiedId(account.unified_id);
			}
			features.forEach((feature: any) => {
				if (feature && feature.key === 141032915 && feature.value === 1) {
					account.wl_website = "true";
				}
				account.wl_json = feature.json;
			});
		});
		return data || [];
	};

	const accounts = await getAllAccounts();

	return {
		accounts,
	};
};

export const useGetAllAccountsUsers = async (filters?: any, currentPage?: number) => {
	const { partner_id } = loginStore.getState();

	const getAllAccountsUsers = async () => {
		const response = await callApi({
			b2bpartner_id: partner_id,
			rows_to_fetch: currentPage ? 5 : 1000,
			startIndex: (currentPage ? currentPage - 1 : 0) * 5 || 0,
			...filters,
			sql: 134679826,
			version: "1.3",
		});
		const data = response.results || [];

		if (data.length === 1 && data[0].message === "ACCESS DENIED") return [];

		return (data || []).map(normalizeUser);
	};

	const getAllAccountsUsersCount = async () => {
		const response = await callApi({
			b2bpartner_id: partner_id,
			sql: 134679841,
			version: "1.1",
			...filters,
		});
		const data = response.count || 0;

		if (response.message === "ACCESS DENIED") return 0;

		return data;
	};

	const users = await getAllAccountsUsers();
	const usersCount = await getAllAccountsUsersCount();
	const total = Math.ceil(usersCount / 5);

	return {
		users: users,
		total: total,
	};
};

export const useEditAccount = async (updatedAccount: any) => {
	const { partner_id, partner_type } = loginStore.getState();

	const response = await callApi({
		id: partner_id,
		pp_type: partner_type,
		sql: 134679862,
		version: "1.0",
		...updatedAccount,
	});
	// const data = await response.json();
	return response || "";
};

export const splitUnifiedId = (unifiedId: string) => {
	const accountType = unifiedId.includes("pa")
		? "partner"
		: unifiedId.includes("co")
			? "corporate"
			: unifiedId.includes("af")
				? "affiliate"
				: unifiedId.includes("ag")
					? "agency"
					: "unknown";
	const splittedUnifiedId = unifiedId.split(accountType.slice(0, 2));
	return {
		typeId: splittedUnifiedId[0],
		accountType,
		b2bpartnerId: splittedUnifiedId[1],
	};
};

export const useEditAccountUser = async (updatedUser: any) => {
	const { partner_id } = loginStore.getState();

	const response = await callApi({
		b2bpartner_id: partner_id,
		sql: 134680008,
		version: "1.1",
		...updatedUser,
	});
	return response;
};

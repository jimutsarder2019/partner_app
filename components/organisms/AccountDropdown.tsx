"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import loginStore from "@/lib/stores/lib/use-login-store";
import { LuSearch } from "react-icons/lu";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { callApi } from "../../lib/callApi";
import AccountSelector from "../ui/account-selector";

interface AccountDropdownProps {
	onChange?: ((value: string | number | any[] | null | any) => void) | undefined; // Updated to handle both types
	selectedAccountOption?: ((value: string | string[] | null | number | any) => void) | undefined;

	valueType?: string;
	width?: string;
	height?: string;
	radius?: string;
	borderColor?: string;
	label?: string;
	allowMultiple?: boolean; // New prop to control multi-select vs single-select
	value?: string[] | string | null; // Optional controlled value prop
	allowSubsidiaries?: boolean;
	get_accounts_credit?: string;
}

export function AccountDropdown({
	onChange,
	selectedAccountOption,
	valueType,
	width,
	height,
	radius,
	borderColor,
	label,
	allowMultiple = false, // Default to false for backward compatibility
	value,
	allowSubsidiaries = false,
	get_accounts_credit = 'false',
}: AccountDropdownProps) {
	const isMobile = useIsMobile();
	const t = useTranslations();

	const [accountList, setAccountList] = useState<any[]>([]);
	const { partner_id, partner_type } = loginStore.getState();
	const [subsidiaries, setSubsidiaries] = useState<{ chinese: any[]; other: any[] }>({
		chinese: [],
		other: [],
	});

	useEffect(() => {
		const getAccountList = async ({
			sql,
			id,
			pp_type,
			version,
			get_accounts_credit,
		}: {
			sql: number;
			id: number;
			pp_type: string;
			version: string;
			get_accounts_credit: string;
		}) => {
			try {
				const params = { sql, id, pp_type, version, get_accounts_credit };
				const data = await callApi(params);
				const accountResults = data.results;

				const _accountData = accountResults.map((item: any) => ({
					data: item,
					unified_id: `${item.id}${item.account_type.toLowerCase().slice(0, 2)}${item.b2bpartner_id}`,
					value:
						valueType === "fleet"
							? `${item.fleet_id} - ${item.id}`
							: valueType === "account"
							? JSON.stringify(item)
							: `${item.id}`,
					label: `${item.name} - ID: ${item.id}${item.account_type.toLowerCase().slice(0, 2)}${item.b2bpartner_id}`,
				}));
				const _chineseSubsidiary = _accountData.filter((item: any) => item.data.subsidiary_id === 4);
				const _otherSubsidiaries = _accountData.filter((item: any) => item.data.subsidiary_id !== 4);
				setSubsidiaries({
					chinese: _chineseSubsidiary,
					other: _otherSubsidiaries,
				});

				setAccountList(_accountData);
				console.log(_accountData);
			} catch (error) {}
		};

		if (partner_id) {
			getAccountList({
				sql: 134679819,
				id: partner_id,
				pp_type: partner_type,
				version: "1.6",
				get_accounts_credit,
			});
		}
	}, [partner_id]);

	const searchIcon = <LuSearch size={16} />;

	const commonProps = {
		...(label && { label }),
		placeholder: t("generic.placeholder_account"),
		leftSection: searchIcon,
		data: accountList,
		searchable: true,
		clearable: true,
		nothingFoundMessage: "No results",
		maxDropdownHeight: 300,
		styles: {
			wrapper: {
				width: width ? width : !isMobile ? `100%` : "",
			},
			input: {
				borderRadius: radius ? radius : "md",
				borderColor: borderColor ? borderColor : "orange.5",
				minHeight: height ? height : 42,
			},
			...(allowMultiple && {
				pill: {
					backgroundColor: "var(--brand-primary)",
					color: "white",
				},
			}),
		},
	};

	return (
		<>
			<label>{label}</label>
			<AccountSelector
				type={
					allowMultiple && allowSubsidiaries && subsidiaries.chinese.length > 0 && subsidiaries.other.length > 0
						? "multi-with-subsidiaries"
						: allowMultiple
						? "multi"
						: "single"
				}
				data={{ accounts: accountList, subsidiaries: subsidiaries }}
				onChange={onChange}
				selectedAccountOption={selectedAccountOption}
				valueType={valueType}
				width={width}
				height={height}
				radius={radius}
				borderColor={borderColor}
				label={label}
				allowMultiple={allowMultiple}
				value={value}
				get_accounts_credit={get_accounts_credit}
			/>
		</>
	);
}

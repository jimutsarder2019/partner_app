import { useIsMobile } from "@/hooks/use-mobile";
import { LuSearch, LuChevronDown, LuChevronUp } from "react-icons/lu";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Button, Checkbox } from "@mantine/core";
import "./account-selector.css";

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
	type: "multi" | "single" | "multi-with-subsidiaries";
	data: { accounts: any[]; subsidiaries: { chinese: any[]; other: any[] } };
	get_accounts_credit?: string;
}

const searchIcon = <LuSearch size={16} />;
const chevronDownIcon = <LuChevronDown size={16} />;
const chevronUpIcon = <LuChevronUp size={16} />;

const MultiSelectWithSubsidiaries = (props: {
	selectedAccounts: string[];
	setSelectedAccounts: (value: string[]) => void;
	width?: string;
	height?: string;
	data: { subsidiaries: { chinese: any[]; other: any[] } };
	get_accounts_credit?: string;
}) => {
	const isMobile = useIsMobile();
	const [selectedType, setSelectedType] = useState<"global" | "chinese">("global");
	const t = useTranslations("generic");

	const switchType = (type: "global" | "chinese") => {
		if (selectedType !== type) {
			setSelectedType(type);
			props.setSelectedAccounts([]);
			props.data.subsidiaries.other.map((item) => (item.checked = false));
			props.data.subsidiaries.chinese.map((item) => (item.checked = false));
		}
	};

	return (
		<div
			style={{
				width: !isMobile ? `max-content` : `100%`,
				// padding: `10px`,
			}}
		>
			<div style={{ display: `flex`, flexDirection: `row`, justifyContent: `space-between` }}>
				<Button
					variant="outline"
					onClick={() => switchType("global")}
					className={`button global-button ${selectedType === "global" ? "active" : ""}`}
				>
					{t("global_accounts")}
				</Button>
				<Button
					variant="outline"
					onClick={() => switchType("chinese")}
					className={`button chinese-button ${selectedType === "chinese" ? "active" : ""}`}
				>
					{t("chinese_accounts")}
				</Button>
			</div>
			<MultiSelect
				{...props}
				data={selectedType === "global" ? props.data.subsidiaries.other : props.data.subsidiaries.chinese}
			/>
		</div>
	);
};

const MultiSelect = (props: {
	selectedAccounts: string[];
	setSelectedAccounts: (value: string[]) => void;
	data: any[];
	width?: string;
	height?: string;
	get_accounts_credit?: string;
}) => {
	const isMobile = useIsMobile();

	return (
		<div
			style={{
				width: !isMobile ? `max-content` : `100%`,
				maxHeight: "450px",
				height: "auto",
				overflowY: `auto`,
				display: `flex`,
				flexDirection: `column`,
				gap: `10px`,
				padding: `10px`,
			}}
		>
			{props.get_accounts_credit === "true"
				? props.data
						.filter((account: any) => account.data.credit_account === "yes")
						.map((account: any) => (
							<div
								key={account.value}
								style={{ display: `flex`, alignItems: `center`, gap: `10px`, cursor: `pointer`, marginBottom: `10px` }}
								onClick={() => {
									account.checked = !account.checked;
									if (account.checked) {
										props.setSelectedAccounts([...props.selectedAccounts, account.value]);
									} else {
										props.setSelectedAccounts(props.selectedAccounts.filter((value) => value !== account.value));
									}
								}}
							>
								<Checkbox
									checked={account.checked}
									size="sm"
									color="orange"
									styles={{ input: { cursor: `pointer` } }}
								/>
								<span>{account.label}</span>
							</div>
						))
				: props.data.map((account: any) => (
						<div
							key={account.value}
							style={{ display: `flex`, alignItems: `center`, gap: `10px`, cursor: `pointer`, marginBottom: `10px` }}
							onClick={() => {
								account.checked = !account.checked;
								if (account.checked) {
									props.setSelectedAccounts([...props.selectedAccounts, account.value]);
								} else {
									props.setSelectedAccounts(props.selectedAccounts.filter((value) => value !== account.value));
								}
							}}
						>
							<Checkbox checked={account.checked} size="sm" color="orange" styles={{ input: { cursor: `pointer` } }} />
							<span>{account.label}</span>
						</div>
					))}
		</div>
	);
};

const SingleSelect = (props: {
	selectedAccount: string | null;
	setSelectedAccount: (value: string | null) => void;
	width?: string;
	height?: string;
	data: { accounts: any[] };
	get_accounts_credit?: string;
}) => {
	const isMobile = useIsMobile();
	return (
		<div
			style={{
				padding: `10px`,
				width: !isMobile ? `max-content` : `100%`,
				maxHeight: "450px",
				height: "auto",
				overflowY: `auto`,
			}}
		>
			{props.get_accounts_credit === "true"
				? props.data.accounts
						.filter((account: any) => account.data.credit_account === "yes")
						.map((account: any) => (
							<div
								key={account.value}
								style={{ display: `flex`, alignItems: `center`, gap: `10px`, cursor: `pointer`, marginBottom: `10px` }}
								onClick={() => props.setSelectedAccount(account.value)}
							>
								<span>{account.label}</span>
							</div>
						))
				: props.data.accounts.map((account) => (
						<div
							key={account.value}
							style={{ display: `flex`, alignItems: `center`, gap: `10px`, cursor: `pointer`, marginBottom: `10px` }}
							onClick={() => props.setSelectedAccount(account.value)}
						>
							<span>{account.label}</span>
						</div>
					))}
		</div>
	);
};

const AccountSelector = (props: AccountDropdownProps) => {
	const [open, setOpen] = useState(false);
	const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
	const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
	const isMobile = useIsMobile();
	const t = useTranslations();
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleOutSideClick = (event: MouseEvent) => {
			if (!ref.current?.contains(event.target as Node)) {
				setOpen(false);
			}
		};

		window.addEventListener("mousedown", handleOutSideClick);

		return () => {
			window.removeEventListener("mousedown", handleOutSideClick);
		};
	}, [ref]);

	useEffect(() => {
		props.selectedAccountOption?.(selectedAccounts);
		props.onChange?.(selectedAccounts);
	}, [selectedAccounts]);

	useEffect(() => {
		props.selectedAccountOption?.(selectedAccount);
		props.onChange?.(selectedAccount);
	}, [selectedAccount]);

	return (
		<div
			ref={ref}
			style={{
				width: props.width ? props.width : !isMobile ? `auto` : `100%`,
				height: props.height ? props.height : `42px`,
				position: `relative`,
			}}
		>
			<button
				style={{
					width: `100%`,
					height: `100%`,
					border: `1px solid #DDDDDD`,
					borderRadius: props.radius ? props.radius : `8px`,
					display: `flex`,
					gap: `10px`,
					alignItems: `center`,
					justifyContent: `space-between`,
					padding: `0 10px`,
					fontSize: `14px`,
					fontWeight: 400,
					color: `#666666`,
					cursor: `pointer`,
					backgroundColor: `#FFFFFF`,
					position: `relative`,
				}}
				onClick={() => setOpen(!open)}
			>
				{searchIcon}
				{props.type === "single" && selectedAccount
					? props.valueType === "account"
						? JSON.parse(selectedAccount).name
						: selectedAccount
					: props.type === "multi" && selectedAccounts.length > 0
						? `${selectedAccounts.length} ${selectedAccounts.length === 1 ? "Account" : "Accounts"} selected`
						: props.type === "multi-with-subsidiaries" && selectedAccounts.length > 0
							? `${selectedAccounts.length} ${selectedAccounts.length === 1 ? "Account" : "Accounts"} selected`
							: t("generic.placeholder_account")}
				{open ? chevronUpIcon : chevronDownIcon}
			</button>
			{open && (
				<div
					style={{
						position: `absolute`,
						top: `100%`,
						left: 0,
						minWidth: `100%`,
						maxWidth: `max-content`,
						maxHeight: `450px`,
						height: `auto`,
						backgroundColor: `#FFFFFF`,
						zIndex: 1000,
						border: `1px solid #DDDDDD`,
						borderRadius: props.radius ? props.radius : `8px`,
						// padding: `10px`,
						boxShadow: `0 0 10px 0 rgba(0, 0, 0, 0.1)`,
					}}
				>
					{props.type === "multi-with-subsidiaries" ? (
						<MultiSelectWithSubsidiaries
							{...props}
							data={props.data}
							selectedAccounts={selectedAccounts}
							setSelectedAccounts={setSelectedAccounts}
						/>
					) : props.type === "multi" ? (
						<MultiSelect
							{...props}
							data={props.data.accounts}
							selectedAccounts={selectedAccounts}
							setSelectedAccounts={setSelectedAccounts}
						/>
					) : (
						<SingleSelect {...props} selectedAccount={selectedAccount} setSelectedAccount={setSelectedAccount} />
					)}
				</div>
			)}
		</div>
	);
};

export default AccountSelector;

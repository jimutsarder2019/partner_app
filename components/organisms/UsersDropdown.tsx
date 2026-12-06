"use client";

import type React from "react";
import { Select } from "@mantine/core";
import { callApi } from "../../lib/callApi";
import { useState, useEffect } from "react";

import { LuSearch } from "react-icons/lu";
import { useIsMobile } from "@/hooks/use-mobile";
import loginStore from "@/lib/stores/lib/use-login-store";
import { useTranslations } from "next-intl";

interface UsersDropdownProps {
	onChange: (value: any) => void;
	selectedUserOption?: (value: string) => void;
	width?: string;
	height?: string;
}

export function UsersDropdown({ onChange, selectedUserOption, width, height }: UsersDropdownProps) {
	const isMobile = useIsMobile();
	const { partner_id } = loginStore.getState();
	const [userList, setUserList] = useState([]);
	const t = useTranslations("credit_line_log");

	const handleOnChange = (value: number, option: string) => {
		selectedUserOption?.(option);
		onChange?.(value);
	};

	useEffect(() => {
		const getUsersList = async ({ sql, partner_id, version }: { sql: number; partner_id: number; version: string }) => {
			try {
				const params = {
					sql,
					b2bpartner_id: partner_id,
					version,
				};
				const data = await callApi(params);
				const usersResults = data.results;
				if (usersResults.length === 1 && usersResults[0].message === "ACCESS DENIED") {
					setUserList([]);
					return;
				}
				const _usersData = usersResults.map((item: any) => ({
					value: `${item.emp_id}`,
					label: `${item.emp_id} - ${item.first_name}`,
				}));
				setUserList(_usersData);
			} catch (error) {
				//TODO::
			}
		};
		if (partner_id) {
			getUsersList({
				sql: 134679840,
				partner_id: partner_id,
				version: "1.0",
			});
		}
	}, [partner_id]);

	const searchIcon = <LuSearch size={16} />;

	return (
		<Select
			placeholder={t("placeholder_user")}
			leftSection={searchIcon}
			data={userList}
			onChange={(value, option) => handleOnChange(value as any, option.label as string)}
			styles={{
				wrapper: { width: width ? width : !isMobile ? `100%` : "" },
				input: { height: height ? height : `42px`, borderRadius: `8px` },
			}}
		/>
	);
}

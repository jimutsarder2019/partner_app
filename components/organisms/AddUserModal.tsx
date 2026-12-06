"use client";

import { useGetAllAccounts } from "@/hooks/use-accounts";
import loginStore from "@/lib/stores/lib/use-login-store";
import {
	Button,
	Checkbox,
	Group,
	Modal,
	PasswordInput,
	Radio,
	SimpleGrid,
	Stack,
	Switch,
	Tabs,
	Text,
	TextInput,
} from "@mantine/core";
import { Check, Copy, Shield, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useCreateNotes } from "@/hooks/use-create-notes";
import { useGetRoles } from "@/hooks/use-get-roles";
import { useNotification } from "@/shared/hooks/useNotification";

interface AddUserModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSave?: (user: Partial<import("@/lib/types/users").User>) => void;
}

export function AddUserModal({ isOpen, onClose, onSave }: AddUserModalProps) {
	const { showSuccess, showError } = useNotification();
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		phone: "",
		password: "",
		autoGeneratePassword: true,
		isDefaultAdmin: false,
		b2bPartnerIds: [] as number[],
		role: 0,
	});
	const [currentTab, setCurrentTab] = useState("details");
	const [roles, setRoles] = useState<any[]>([]);
	const [accounts, setAccounts] = useState<any[]>([]);
	const [loading, setLoading] = useState(false);
	const [saving, setSaving] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [copied, setCopied] = useState(false);
	const t = useTranslations("users");
	const tGeneric = useTranslations("generic");

	const { partner_id, partner_type, session_id } = loginStore.getState();

	// Reset form and fetch accounts when modal opens
	useEffect(() => {
		const resetForm = () => {
			setFormData({
				name: "",
				email: "",
				phone: "",
				password: "",
				autoGeneratePassword: false,
				isDefaultAdmin: false,
				b2bPartnerIds: [],
				role: 0,
			});
			setCurrentTab("details");
			setCopied(false);
		};

		const fetchAccounts = async () => {
			try {
				setLoading(true);
				// console.log("Fetching accounts...");
				const { accounts: fetchedAccounts } = await useGetAllAccounts();
				// console.log("Fetched accounts:", fetchedAccounts);

				// Filter to show only account-level partners (no sub-accounts)
				// and only accounts the current user has access to
				const filteredAccounts = fetchedAccounts.filter((account: any) => {
					// Only show accounts where current user has access
					// Filter to show only account-level partners (not sub-accounts)
					return account.b2bpartner_id;
				});

				// console.log("Filtered accounts:", filteredAccounts);
				setAccounts(filteredAccounts);
			} catch (error) {
				console.error("Error fetching accounts:", error);
			} finally {
				setLoading(false);
			}
		};

		if (isOpen) {
			resetForm();
			fetchAccounts();
		}
	}, [isOpen]);

	useEffect(() => {
		const getRoles = async () => {
			const fetchedRoles = await useGetRoles();
			const rolesMap = {
				"Agency Super Admin": "admin",
				"Credit Agent View All": "credit_agent_view_all",
				"Payer Agent View All": "payer_agent_view_all",
				"Payer Agent": "payer_agent",
				"Credit Agent": "credit_agent",
			};
			const formattedRoles = fetchedRoles.map((role: any) => {
				return {
					id: role.id,
					type: rolesMap[role.type as keyof typeof rolesMap],
				};
			});
			setRoles(formattedRoles);
		};
		getRoles();
	}, [isOpen]);

	const generatePassword = () => {
		const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
		let password = "";
		for (let i = 0; i < 12; i++) {
			password += chars.charAt(Math.floor(Math.random() * chars.length));
		}
		setFormData((prev) => ({ ...prev, password, autoGeneratePassword: false }));
	};

	const copyPassword = async () => {
		if (formData.password) {
			try {
				await navigator.clipboard.writeText(formData.password);
				setCopied(true);
				setTimeout(() => setCopied(false), 2000);
			} catch (err) {
				console.error("Failed to copy password:", err);
			}
		}
	};

	const handleAccountToggle = (accountId: number) => {
		setFormData((prev) => ({
			...prev,
			b2bPartnerIds: prev.b2bPartnerIds.includes(accountId)
				? prev.b2bPartnerIds.filter((id) => id !== accountId)
				: [...prev.b2bPartnerIds, accountId],
		}));
	};

	const handleNext = () => {
		if (currentTab === "details") {
			setCurrentTab("permission");
		} else if (currentTab === "permission") {
			setCurrentTab("reset-password");
		}
	};

	const handlePrevious = () => {
		if (currentTab === "permission") {
			setCurrentTab("details");
		} else if (currentTab === "reset-password") {
			setCurrentTab("permission");
		}
	};

	const handleSave = async () => {
		if (
			!formData.name ||
			!formData.email ||
			!formData.phone ||
			!formData.password ||
			!formData.b2bPartnerIds ||
			!formData.role
		) {
			showError(t("please_fill_in_all_fields"));
			return;
		}
		try {
			setSaving(true);
			const apiData = {
				email: formData.email,
				name: formData.name,
				password: formData.password,
				phone: formData.phone,
				b2bPartnerIds: formData.b2bPartnerIds,
				isDefaultAdmin: formData.isDefaultAdmin ? 1 : 0,
				role: formData.role,
			};

			// Call the API
			const apiUrl = process.env.NEXT_PUBLIC_USER_CREATE_API;
			const response = await fetch(`${apiUrl}?ses=${session_id}`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(apiData),
			});

			if (response.ok) {
				showSuccess(t("user_created_successfully"));
				await useCreateNotes(`New user (${formData.name}) is created`);
				const nameParts = formData.name.trim().split(" ");
				onSave?.({
					first_name: nameParts[0] ?? formData.name,
					last_name: nameParts.slice(1).join(" "),
					middle_name: "",
					email: formData.email,
					cell_phone: formData.phone,
					is_defualt_admin: formData.isDefaultAdmin ? 1 : 0,
					roles: [{ role_name: formData.isDefaultAdmin ? "Default Admin" : String(formData.role) }],
					b2baccounts: [],
					status: null,
				});
				onClose();
			} else {
				const result = await response.json();
				showError(t("failed_to_create_user") + " " + result.errMsg);
				console.error("Failed to create user:", response.statusText);
			}
		} catch (error) {
			console.log("error", error);
			showError(t("failed_to_create_user"));
			console.error("Error creating user:", error);
		} finally {
			setSaving(false);
		}
	};

	const isDetailsValid = formData.name && formData.email && formData.phone && formData.password;
	const isPermissionValid = formData.isDefaultAdmin || (formData.b2bPartnerIds.length > 0 && formData.role > 0);

	return (
		<Modal opened={isOpen} onClose={onClose} title={t("add_user")} size="md" centered>
			<Tabs value={currentTab} onChange={(value: any) => value && setCurrentTab(value)}>
				<Tabs.List grow>
					<Tabs.Tab value="details" leftSection={<User size={16} />}>
						{t("details")}
					</Tabs.Tab>
					<Tabs.Tab value="permission" leftSection={<Shield size={16} />}>
						{t("permission")}
					</Tabs.Tab>
				</Tabs.List>

				<Tabs.Panel value="details" pt="md">
					<Stack gap="md">
						<TextInput
							label={t("name")}
							placeholder="tony"
							required
							value={formData.name}
							onChange={(e: any) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
						/>

						<TextInput
							label={t("email")}
							type="email"
							placeholder="111@qq.com"
							required
							value={formData.email}
							onChange={(e: any) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
						/>

						<TextInput
							label={t("phone")}
							type="tel"
							placeholder="+86111"
							required
							value={formData.phone}
							onChange={(e: any) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
						/>

						<Stack gap="xs">
							<Stack gap="xs">
								<Text size="sm" fw={500}>
									{t("password")} *
								</Text>
								<Group gap="xs" align="end">
									<PasswordInput
										placeholder={t("placeholder_enter_password")}
										required
										value={formData.password}
										onChange={(e: any) =>
											setFormData((prev) => ({
												...prev,
												password: e.target.value,
												autoGeneratePassword: false,
											}))
										}
										rightSection={
											formData.password ? (
												<button
													type="button"
													onClick={copyPassword}
													className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
													title={copied ? "Copied!" : "Copy password"}
												>
													{copied ? (
														<Check size={16} className="text-green-600" />
													) : (
														<Copy size={16} className="text-gray-500" />
													)}
												</button>
											) : null
										}
										style={{ flex: 1 }}
									/>
									<Button size="sm" onClick={generatePassword} color="orange" variant="outline">
										{t("generate_password")}
									</Button>
								</Group>
							</Stack>
							<Text size="xs" c="dimmed">
								{t("copy_password_before_saving")}
							</Text>
						</Stack>
					</Stack>
				</Tabs.Panel>

				<Tabs.Panel value="permission" pt="md">
					<Stack gap="lg">
						<Stack gap="xs">
							<Text size="sm" fw={500}>
								{t("set_as_default_admin")}
							</Text>
							<Switch
								label={t("default_admin")}
								checked={formData.isDefaultAdmin}
								onChange={(event: any) => {
									const isChecked = event.currentTarget ? event.currentTarget.checked : !formData.isDefaultAdmin;
									setFormData((prev) => ({
										...prev,
										isDefaultAdmin: isChecked,
									}));
								}}
							/>
						</Stack>

						{!formData.isDefaultAdmin && (
							<>
								<Stack gap="xs">
									<Text size="sm" fw={500}>
										{t("account_access")} *
									</Text>
									{loading ? (
										<Text size="sm" c="dimmed">
											{t("loading_accounts")}...
										</Text>
									) : (
										<Stack gap="xs">
											<Checkbox
												label={t("select_all")}
												checked={formData.b2bPartnerIds.length === accounts.length}
												onChange={() => {
													if (formData.b2bPartnerIds.length === accounts.length) {
														setFormData((prev) => ({
															...prev,
															b2bPartnerIds: [],
														}));
													} else {
														setFormData((prev) => ({
															...prev,
															b2bPartnerIds: accounts.map((account) => account.b2bpartner_id),
														}));
													}
												}}
											/>
											{accounts.map((account) => (
												<Checkbox
													key={account.b2bpartner_id}
													checked={formData.b2bPartnerIds.includes(account.b2bpartner_id)}
													onChange={() => handleAccountToggle(account.b2bpartner_id)}
													label={`${account.b2bpartner_id} ${account.name || account.fleet_name}`}
												/>
											))}
										</Stack>
									)}
								</Stack>

								<Stack gap="xs">
									<Text size="sm" fw={500}>
										{t("role")} *
									</Text>
									<Radio.Group
										value={formData.role.toString()}
										onChange={(value: any) =>
											setFormData((prev) => ({
												...prev,
												role: parseInt(value),
											}))
										}
									>
										<SimpleGrid cols={2} spacing="md">
											{roles.map((role) => (
												<Radio key={role.id} value={role.id.toString()} label={t(role.type)} />
											))}
										</SimpleGrid>
									</Radio.Group>
								</Stack>
							</>
						)}
					</Stack>
				</Tabs.Panel>
			</Tabs>

			<Group justify="space-between" mt="xl">
				<Button variant="default" onClick={onClose}>
					{tGeneric("cancel")}
				</Button>
				<Group gap="xs">
					{currentTab === "permission" && (
						<Button variant="default" onClick={handlePrevious}>
							{tGeneric("previous_step_button")}
						</Button>
					)}
					{currentTab === "details" ? (
						<Button onClick={handleNext} disabled={!isDetailsValid} color="orange">
							{tGeneric("next_step_button")}
						</Button>
					) : (
						<Button onClick={handleSave} disabled={!isPermissionValid || saving} loading={saving} color="orange">
							{tGeneric("save_user")}
						</Button>
					)}
				</Group>
			</Group>
		</Modal>
	);
}

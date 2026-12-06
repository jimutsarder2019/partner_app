"use client";

import { useState, useEffect } from "react";
import { X, Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useGetRoles } from "@/hooks/use-get-roles";
import { useGetAllAccounts, useEditAccountUser } from "@/hooks/use-accounts";
import { useNotification } from "@/shared/hooks";
import { Checkbox, Radio, SimpleGrid, Stack, Text } from "@mantine/core";
import loginStore from "@/lib/stores/lib/use-login-store";

interface EditUserModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSave: (userData: any) => void;
	userData: any;
}

export function EditUserModal({ isOpen, onClose, onSave, userData }: EditUserModalProps) {
	const [activeTab, setActiveTab] = useState("details");
	const [roles, setRoles] = useState<any[]>([]);
	const [accounts, setAccounts] = useState<any[]>([]);
	const [formData, setFormData] = useState({
		first_name: "",
		email: "",
		cell_phone: "",
		isActive: 0,
		isDefaultAdmin: 0,
		accountAccess: [] as string[],
		role: 0,
		newPassword: "",
		confirmPassword: "",
	});
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [error, setError] = useState(false);
	const t = useTranslations("users");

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

	useEffect(() => {
		if (userData && isOpen) {
			setFormData({
				first_name: userData.first_name || "",
				email: userData.email || "",
				cell_phone: userData.cell_phone || "",
				isActive: userData.status === 1 ? 1 : 0,
				isDefaultAdmin: userData.is_defualt_admin === 1 ? 1 : 0,
				accountAccess: (userData.b2baccounts || []).map((account: any) => String(account.id)),
				role: userData.is_defualt_admin === 1 ? 0 : userData.roles?.[0]?.role_id || 0,
				newPassword: "",
				confirmPassword: "",
			});
		}
	}, [userData, isOpen]);

	const handleAccountToggle = (accountId: number) => {
		setFormData((prev) => ({
			...prev,
			accountAccess: prev.accountAccess.includes(String(accountId))
				? prev.accountAccess.filter((id) => id !== String(accountId))
				: [...prev.accountAccess, String(accountId)],
		}));
	};

	const handleSelectAll = () => {
		const allAccountIds = accounts.map((account) => String(account.b2bpartner_id));
		const allSelected = allAccountIds.every((id) => formData.accountAccess.includes(id));

		setFormData((prev) => ({
			...prev,
			accountAccess: allSelected ? [] : allAccountIds,
		}));
	};

	const checkUpdateList = (formData: any, userData: any) => {
		const updateList = [];
		if (formData.first_name !== userData.first_name) updateList.push("first_name");
		if (formData.email !== userData.email) updateList.push("email");
		if (formData.phone !== userData.cell_phone) updateList.push("cell_phone");
		if (formData.isActive !== userData.status) updateList.push("status");
		if (formData.password === formData.confirmPassword && formData.password !== "") updateList.push("password");
		if (formData.isDefaultAdmin === 1) updateList.push("is_default_admin");
    if (formData.isDefaultAdmin === 0 && formData.accountAccess.length > 0 && formData.role !== "") {
      updateList.push("roles");
    }
		return updateList;
	};

	const handleSave = async () => {
		const updateList = checkUpdateList(formData, userData);
    if (userData.is_defualt_admin === 1 && formData.isActive === 0) {
      useNotification().showError(t("edit_user_modal.default_admin_cannot_be_deactivated"));
      return;
    }
		const updatedUser = {
			update_list: updateList,
			...formData,
			b2bpartner_id: loginStore.getState().partner_id,
			fleet_id: loginStore.getState().fleet_id,
			person_id: userData.person_id,
			emp_id: userData.emp_id,
		};
		const message = await useEditAccountUser(updatedUser);
		message.status === "SUCCESS"
			? useNotification().showSuccess("User updated successfully")
			: useNotification().showError("An error occurred while updating the user");
		onSave(formData);
		onClose();
	};

	// Reset form and fetch accounts when modal opens
	useEffect(() => {
		const resetForm = () => {
			setFormData({
				first_name: userData.first_name || "",
				email: userData.email || "",
				cell_phone: userData.cell_phone || "",
				isActive: userData.status === 1 ? 1 : userData.is_defualt_admin === 1 ? 1 : 0,
				isDefaultAdmin: userData.is_defualt_admin === 1 ? 1 : 0,
				accountAccess: (userData.b2baccounts || []).map((account: any) => String(account.id)),
				role: userData.is_defualt_admin === 1 ? 0 : userData.roles?.[0]?.role_id || 0,
				newPassword: "",
				confirmPassword: "",
			});
		};

		const fetchAccounts = async () => {
			try {
				const { accounts: fetchedAccounts } = await useGetAllAccounts();
				// console.log("Fetched accounts:", fetchedAccounts);

				// Filter to show only account-level partners (no sub-accounts)
				// and only accounts the current user has access to
				const filteredAccounts = fetchedAccounts.filter((account: any) => {
					// Only show accounts where current user has access
					// Filter to show only account-level partners (not sub-accounts)
					return account.b2bpartner_id;
				});

				setAccounts(filteredAccounts);
			} catch (error) {
				console.error("Error fetching accounts:", error);
			}
		};

		if (isOpen) {
			resetForm();
			fetchAccounts();
		}
	}, [isOpen]);

	useEffect(() => {
		const validatePassword = () => {
			if (formData.newPassword !== formData.confirmPassword) {
				setErrorMessage(t("passwords.match"));
				setError(true);
				return false;
			}
			if (formData.newPassword.length < 6) {
				setErrorMessage(t("passwords.length"));
				setError(true);
				return false;
			}
			// check if password contains at least one uppercase letter, one lowercase letter, one number and one special character
			// if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/.test(formData.newPassword)) {
			//   setErrorMessage(t("passwords.content"))
			//   setError(true)
			//   return false;
			// }
			setError(false);
			setErrorMessage("");
			return true;
		};
		if (formData.newPassword || formData.confirmPassword) {
			validatePassword();
		}
	}, [formData.newPassword, formData.confirmPassword]);

	if (!isOpen) return null;

	const allAccountIds = accounts.map((account) => String(account.b2bpartner_id));
	const allSelected = allAccountIds.every((id) => formData.accountAccess.includes(id));

	return (
		<div className="fixed inset-0 bg-gray-800/70 flex items-center justify-center z-50">
			<div className="bg-white rounded-lg w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
				<div className="flex items-center justify-between p-6 border-b">
					<h2 className="text-xl font-semibold">{t("edit_user_modal.edit_user")}</h2>
					<button onClick={onClose} className="text-gray-400 hover:text-gray-600">
						<X size={24} />
					</button>
				</div>

				{/* Tabs */}
				<div className="flex border-b">
					<button
						onClick={() => setActiveTab("details")}
						className={`px-6 py-3 text-sm font-medium border-b-2 ${
							activeTab === "details"
								? "border-orange-500 text-orange-600"
								: "border-transparent text-gray-500 hover:text-gray-700"
						}`}
					>
						{t("edit_user_modal.details")}
					</button>
					<button
						onClick={() => setActiveTab("permission")}
						className={`px-6 py-3 text-sm font-medium border-b-2 ${
							activeTab === "permission"
								? "border-orange-500 text-orange-600"
								: "border-transparent text-gray-500 hover:text-gray-700"
						}`}
					>
						{t("edit_user_modal.permission")}
					</button>
					<button
						onClick={() => setActiveTab("reset-password")}
						style={{ display: "none" }}
						className={`px-6 py-3 text-sm font-medium border-b-2 ${
							activeTab === "reset-password"
								? "border-orange-500 text-orange-600"
								: "border-transparent text-gray-500 hover:text-gray-700"
						}`}
					>
						{t("edit_user_modal.reset_password")}
					</button>
				</div>

				<div className="p-6">
					{activeTab === "details" && (
						<div className="space-y-4">
							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">
									{t("edit_user_modal.user_status")}
								</label>
								<div className="flex items-center space-x-3">
									<button
										onClick={() => setFormData((prev) => ({ ...prev, isActive: prev.isActive === 1 ? 0 : 1 }))}
										className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
											formData.isActive === 1 ? "bg-orange-500" : "bg-gray-300"
										}`}
									>
										<span
											className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
												formData.isActive === 1 ? "translate-x-6" : "translate-x-1"
											}`}
										/>
									</button>
									<span className="text-sm text-gray-700">
										{formData.isActive === 1 ? t("edit_user_modal.active") : t("edit_user_modal.inactive")}
									</span>
								</div>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-1">
									{t("edit_user_modal.first_name")} *
								</label>
								<input
									type="text"
									value={formData.first_name}
									onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
								/>
							</div>
							<div>
								<label className="block text-sm font-medium text-gray-700 mb-1">{t("edit_user_modal.email")} *</label>
								<input
									type="email"
									value={formData.email}
									onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
								/>
							</div>
							<div>
								<label className="block text-sm font-medium text-gray-700 mb-1">{t("edit_user_modal.phone")} *</label>
								<input
									type="tel"
									value={formData.cell_phone}
									onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
								/>
							</div>
						</div>
					)}

					{activeTab === "permission" && (
						<div className="space-y-6">
							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">
									{t("edit_user_modal.set_as_default_admin")}
								</label>
								<div className="flex items-center space-x-3">
									<button
										onClick={() =>
											setFormData((prev) => ({ ...prev, isDefaultAdmin: prev.isDefaultAdmin === 1 ? 0 : 1 }))
										}
										className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
											formData.isDefaultAdmin === 1 ? "bg-orange-500" : "bg-gray-300"
										}`}
									>
										<span
											className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
												formData.isDefaultAdmin === 1 ? "translate-x-6" : "translate-x-1"
											}`}
										/>
									</button>
									<span className="text-sm text-gray-700">{formData.isDefaultAdmin === 1 ? t("edit_user_modal.default_admin") : t("edit_user_modal.not_default_admin")}</span>
								</div>
							</div>

							{formData.isDefaultAdmin === 0 && (
								<>
									<Stack gap="xs">
										<Text size="sm" fw={500}>
											{t("edit_user_modal.account_access")} *
										</Text>
										<Stack gap="xs">
											<Checkbox
												label={t("edit_user_modal.select_all")}
												checked={allSelected}
												onChange={handleSelectAll}
											/>
											{accounts.map((account) => (
												<Checkbox
													key={account.b2bpartner_id}
													checked={formData.accountAccess.includes(String(account.b2bpartner_id))}
													onChange={() => handleAccountToggle(account.b2bpartner_id)}
													label={`${account.b2bpartner_id} ${account.name || account.fleet_name}`}
												/>
											))}
										</Stack>
									</Stack>

									<Stack gap="xs">
										<Text size="sm" fw={500}>
											{t("edit_user_modal.role")} *
										</Text>
										<Radio.Group
											value={String(formData.role)}
											onChange={(value) =>
												setFormData((prev) => ({
													...prev,
													role: parseInt(value),
												}))
											}
										>
											<SimpleGrid cols={2} spacing="md">
												{roles.map((role) => (
													<Radio key={role.id} value={String(role.id)} label={t(role.type)} />
												))}
											</SimpleGrid>
										</Radio.Group>
									</Stack>
								</>
							)}
						</div>
					)}

					{activeTab === "reset-password" && (
						<div className="space-y-4">
							<div>
								<label className="block text-sm font-medium text-gray-700 mb-1">
									{t("edit_user_modal.new_password")} *
								</label>
								<div className="relative">
									<input
										autoComplete="off"
										type={showPassword ? "text" : "password"}
										value={formData.newPassword}
										onChange={(e) => setFormData((prev) => ({ ...prev, newPassword: e.target.value }))}
										className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
										placeholder={t("edit_user_modal.enter_new_password")}
									/>
									<button
										type="button"
										onClick={() => setShowPassword(!showPassword)}
										className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
									>
										{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
									</button>
								</div>
							</div>
							<div>
								<label className="block text-sm font-medium text-gray-700 mb-1">
									{t("edit_user_modal.confirm_new_password")} *
								</label>
								<div className="relative">
									<input
										autoComplete="off"
										type={showConfirmPassword ? "text" : "password"}
										value={formData.confirmPassword}
										onChange={(e) => setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))}
										className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
										placeholder={t("edit_user_modal.enter_new_password_again")}
									/>
									<button
										type="button"
										onClick={() => setShowConfirmPassword(!showConfirmPassword)}
										className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
									>
										{showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
									</button>
								</div>
							</div>
							{error && <p className="text-red-500 text-sm">{errorMessage}</p>}
						</div>
					)}
				</div>

				<div className="flex justify-end space-x-3 p-6 border-t">
					<button onClick={onClose} className="px-4 py-2 text-gray-600 bg-gray-100 rounded hover:bg-gray-200">
						{t("edit_user_modal.cancel")}
					</button>
					<button
						onClick={handleSave}
						disabled={error}
						className={`px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 ${error ? "opacity-50 cursor-not-allowed" : ""}`}
					>
						{t("edit_user_modal.save")}
					</button>
				</div>
			</div>
		</div>
	);
}

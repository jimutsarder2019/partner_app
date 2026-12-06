"use client";

import { useState } from "react";
import { Paper, Button, Grid, Stack, Box, Divider, Alert } from "@mantine/core";
import { DashboardLayout } from "../../components/organisms/DashboardLayout";
import { useIsMobile } from "@/hooks/use-mobile";
import { apis } from "@/shared/urls";
import pageStore from "@/lib/stores/lib/use-page-store";
import { callApi } from "../../lib/callApi";
import { Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react";
import { useCreateNotes } from "@/hooks/use-create-notes";

export default function ChangePasswordPage() {
  const ses =
    typeof window !== "undefined" ? localStorage.getItem("ses") : null;
  const partnerType =
    typeof window !== "undefined" ? localStorage.getItem("access.type") : null;

  const loginEmail =
    typeof window !== "undefined"
      ? localStorage.getItem("access.login.email")
      : null;

  const { stage } = pageStore.getState();
  const isMobile = useIsMobile();
  const [form, setForm] = useState({
    original_pass: "",
    new_pass: "",
    confirm_new_pass: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [showOriginalPass, setShowOriginalPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showNewConfirmPass, setShowNewConfirmPass] = useState(false);

  const toggleOriginalPassword = () => setShowOriginalPass((prev) => !prev);
  const toggleNewPassword = () => setShowNewPass((prev) => !prev);
  const toggleNewConfirmPassword = () => setShowNewConfirmPass((prev) => !prev);

  const validateForm = (): string | null => {
    if (!form.original_pass || !form.new_pass || !form.confirm_new_pass) {
      return "Please fill in all fields";
    }

    if (form.new_pass.length < 6) {
      return "New password must be at least 6 characters long";
    }

    if (form.new_pass !== form.confirm_new_pass) {
      return "New password and confirm password don't match";
    }

    if (form.original_pass === form.new_pass) {
      return "New password must be different from the original password";
    }

    return null;
  };

  const handleChangePassword = async () => {
    setSuccessMessage("");
    setErrorMessage("");

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsLoading(true);
    const payload = {
      old_password: form.original_pass,
      new_password: form.new_pass,
    };

    try {
      if (partnerType === "agency_emp" || partnerType === "affiliate") {
        await updatePassForAgencyAffiliateAccount(payload);
      } else {
        await updatePassForCorporatePartnerAccount(payload);
      }
    } catch (error: any) {
      setErrorMessage(
        error?.errMsg ||
          error?.message ||
          "Failed to change password. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const updatePassForAgencyAffiliateAccount = async ({
    old_password,
    new_password,
  }: {
    old_password: string;
    new_password: string;
  }) => {
    const api_main_url: string =
      partnerType === "agency_emp"
        ? (apis[stage].agencyUpdatePwd as string)
        : (apis[stage].affiliateUpdatePwd as string);
    const _api = `${api_main_url}?ses=${ses}`;
    const _response = await callApi(
      {
        old_password,
        new_password,
      },
      false,
      _api,
      "PATCH"
    );

    if (_response?.status === "success") {
      setForm({
        original_pass: "",
        new_pass: "",
        confirm_new_pass: "",
      });
      setErrorMessage("");
      setSuccessMessage("Password changed successfully!");
      await useCreateNotes(`Password changed successfully`);
    } else {
      throw new Error(_response?.message || "Failed to change password");
    }
  };

  const updatePassForCorporatePartnerAccount = async ({
    old_password,
    new_password,
  }: {
    old_password: string;
    new_password: string;
  }) => {
    const changePasswordApi =
      partnerType === "corporate"
        ? apis[stage].corporateUpdatePwdCheck
        : apis[stage].partnerUpdatePwdCheck;

    if (!changePasswordApi) {
      throw new Error("Password update API endpoint not configured");
    }

    const salt = getSalt();
    if (!salt) {
      throw new Error("Failed to generate password salt");
    }

    const keyAndSalt = new_password + salt;
    const hash = await getHash(keyAndSalt);

    // Verify old password first
    const _existAcc = await callApi(
      {
        email: loginEmail,
        password: old_password,
      },
      false,
      changePasswordApi
    );

    if (!_existAcc?.ses) {
      throw new Error("Current password is incorrect");
    }

    // Update password with hash and salt
    const _response = await callApi({
      sql: 134677717,
      old_password: old_password,
      new_password: new_password,
      password_hash: hash,
      password_salt: salt,
    });

    if (_response) {
      setForm({
        original_pass: "",
        new_pass: "",
        confirm_new_pass: "",
      });
      setErrorMessage("");
      setSuccessMessage("Password changed successfully!");
      await useCreateNotes(`Password changed successfully`);
    } else {
      throw new Error("Failed to update password");
    }
  };

  const getSalt = (): string | null => {
    const charset =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    if (
      typeof window !== "undefined" &&
      window.crypto &&
      window.crypto.getRandomValues
    ) {
      const values = new Uint32Array(32);
      window.crypto.getRandomValues(values);
      let salt = "";
      for (let i = 0; i < 32; i++) {
        salt += charset[values[i] % charset.length];
      }
      return salt;
    }
    return null;
  };

  const getHash = async (data: string): Promise<string> => {
    const dataEncode = new TextEncoder().encode(data);
    const dataHash = await crypto.subtle.digest("SHA-256", dataEncode);
    const dataArray = Array.from(new Uint8Array(dataHash));
    const dataHex = dataArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return dataHex;
  };

  return (
    <DashboardLayout>
      <Paper radius="md" className="p-6 mb-6">
        <div
          className={`flex ${isMobile ? "flex-col" : "flex-row"} ${
            isMobile ? "items-start" : "items-center"
          } justify-between mb-2`}
        >
          <div
            className={`flex flex-row items-center justify-between ${
              isMobile ? "w-full" : ""
            }`}
          >
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Change Password
            </h2>
          </div>
        </div>
        <Divider my="sm" />
        <Box>
          <Stack gap="md">
            {/* Error and Success Messages */}
            {errorMessage && (
              <Alert
                icon={<AlertCircle size={16} />}
                title="Error"
                color="red"
                onClose={() => setErrorMessage("")}
                withCloseButton
              >
                {errorMessage}
              </Alert>
            )}

            {successMessage && (
              <Alert
                icon={<CheckCircle size={16} />}
                title="Success"
                color="green"
                onClose={() => setSuccessMessage("")}
                withCloseButton
              >
                {successMessage}
              </Alert>
            )}

            {/* Form Fields */}
            <Grid>
              <Grid.Col span={{ base: 12, md: 8, lg: 6 }}>
                <Stack gap="md">
                  {/* Original Password */}
                  <div className="space-y-2" style={{ position: "relative" }}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Current Password <span className="text-red-500">*</span>
                    </label>
                    <input
                      style={{ fontSize: "14px" }}
                      placeholder="Enter your current password"
                      type={showOriginalPass ? "text" : "password"}
                      className="w-full border border-gray-300 rounded px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      value={form.original_pass}
                      onChange={(e) =>
                        setForm({ ...form, original_pass: e.target.value })
                      }
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={toggleOriginalPassword}
                      className="absolute right-3 top-9 text-gray-500 hover:text-gray-700 focus:outline-none"
                      aria-label={
                        showOriginalPass ? "Hide password" : "Show password"
                      }
                      disabled={isLoading}
                    >
                      {showOriginalPass ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {/* New Password */}
                  <div className="space-y-2" style={{ position: "relative" }}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      New Password <span className="text-red-500">*</span>
                      <span className="text-xs text-gray-500 ml-2">
                        (min. 6 characters)
                      </span>
                    </label>
                    <input
                      style={{ fontSize: "14px" }}
                      placeholder="Enter your new password"
                      type={showNewPass ? "text" : "password"}
                      className="w-full border border-gray-300 rounded px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      value={form.new_pass}
                      onChange={(e) =>
                        setForm({ ...form, new_pass: e.target.value })
                      }
                      disabled={isLoading}
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={toggleNewPassword}
                      className="absolute right-3 top-9 text-gray-500 hover:text-gray-700 focus:outline-none"
                      aria-label={
                        showNewPass ? "Hide password" : "Show password"
                      }
                      disabled={isLoading}
                    >
                      {showNewPass ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  {/* Confirm New Password */}
                  <div className="space-y-2" style={{ position: "relative" }}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Confirm New Password{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      style={{ fontSize: "14px" }}
                      placeholder="Re-enter your new password"
                      type={showNewConfirmPass ? "text" : "password"}
                      className="w-full border border-gray-300 rounded px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      value={form.confirm_new_pass}
                      onChange={(e) =>
                        setForm({ ...form, confirm_new_pass: e.target.value })
                      }
                      disabled={isLoading}
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={toggleNewConfirmPassword}
                      className="absolute right-3 top-9 text-gray-500 hover:text-gray-700 focus:outline-none"
                      aria-label={
                        showNewConfirmPass ? "Hide password" : "Show password"
                      }
                      disabled={isLoading}
                    >
                      {showNewConfirmPass ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <Button
                      onClick={handleChangePassword}
                      loading={isLoading}
                      disabled={isLoading}
                      radius="md"
                      size="md"
                      className="bg-orange-500 hover:bg-orange-600"
                    >
                      {isLoading ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </Stack>
              </Grid.Col>
            </Grid>
          </Stack>
        </Box>
      </Paper>
    </DashboardLayout>
  );
}

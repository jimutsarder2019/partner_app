"use client";

import type React from "react";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Alert, AlertDescription } from "../ui/alert";
import { LuLoaderCircle, LuChevronDown, LuEye, LuEyeOff } from "react-icons/lu";
import { useTranslations } from "next-intl";
import {
  fetchAccountsByEmail,
  AccountOption,
} from "../../services/accountService";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

interface AuthFormProps {
  type: "signin" | "signup";
}

export const AuthForm: React.FC<AuthFormProps> = ({ type }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [accounts, setAccounts] = useState<AccountOption[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<AccountOption | null>(
    null,
  );
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showPiggybackLogin, setShowPiggybackLogin] = useState(false);
  const [employeeEmail, setEmployeeEmail] = useState("");
  const [logoClickCount, setLogoClickCount] = useState(0);
  const { login, piggybackLogin, isLoading } = useAuth();
  const accountDropdownRef = useRef<HTMLDivElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isBtnNotVisible, setIsBtnNotVisible] = useState(true);
  const t = useTranslations("auth");

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const togglePassword = () => setShowPassword((prev) => !prev);

  // Fetch accounts when email is valid
  useEffect(() => {
    const fetchAccounts = async () => {
      if (email && emailRegex.test(email)) {
        setIsLoadingAccounts(true);
        setIsBtnNotVisible(true);
        setError("");
        try {
          const accountOptions = await fetchAccountsByEmail(email);
          setAccounts(accountOptions);
          if (accountOptions.length > 0) {
            setShowAccountDropdown(true);
            if (accountOptions.length === 1) {
              setSelectedAccount(accountOptions[0]);
              setIsBtnNotVisible(false);
            }
          } else {
            setError(t("error_invalid_credentials"));
          }
        } catch (error) {
          console.error("Error fetching accounts:", error);
          setAccounts([]);
        } finally {
          setIsLoadingAccounts(false);
        }
      } else {
        setAccounts([]);
        setSelectedAccount(null);
        setShowAccountDropdown(false);
      }
    };

    const timeoutId = setTimeout(fetchAccounts, 500); // Debounce API calls
    return () => clearTimeout(timeoutId);
  }, [email]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(event.target as Node)
      ) {
        setShowAccountDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Listen for logo clicks to enable piggyback login
  useEffect(() => {
    const handleLogoClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      // Check if the click is on the logo or its parent container
      if (target.closest("[data-logo]") || target.closest("svg[data-logo]")) {
        const newCount = logoClickCount + 1;
        setLogoClickCount(newCount);

        if (newCount >= 5) {
          setShowPiggybackLogin(true);
          setLogoClickCount(0); // Reset counter
        }
      }
    };

    document.addEventListener("click", handleLogoClick);
    return () => {
      document.removeEventListener("click", handleLogoClick);
    };
  }, [logoClickCount]);

  const handleAccountSelect = (account: AccountOption) => {
    setSelectedAccount(account);
    setShowAccountDropdown(false);
    setIsBtnNotVisible(false);
  };

  const handleForgotPasswordFinish = (data: any) => {
    console.log("Password reset completed:", data);
    // TODO: Handle successful password reset
    setShowForgotPassword(false);
    setError(
      "Password has been reset successfully. Please sign in with your new password.",
    );
  };

  const handleForgotPasswordCancel = () => {
    setShowForgotPassword(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    // Check if piggyback login is enabled and employee email is provided
    if (showPiggybackLogin && !employeeEmail) {
      setError("Please enter employee email for piggyback login");
      return;
    }

    // Check if account selection is required (when multiple accounts are available)
    if (accounts.length > 1 && !selectedAccount) {
      setError("Please select an account to continue");
      return;
    }

    try {
      if (showPiggybackLogin) {
        // Use piggyback login
        const result = await piggybackLogin(
          email,
          password,
          employeeEmail,
          selectedAccount
            ? {
                id: selectedAccount.id,
                account_type: selectedAccount.account_type,
              }
            : undefined,
        );
        if (!result) {
          setError("Invalid email or password");
        }
      } else {
        // Use regular login
        const success = await login(
          email,
          password,
          selectedAccount
            ? {
                id: selectedAccount.id,
                account_type: selectedAccount.account_type,
              }
            : undefined,
        );
        if (!success) {
          setError("Invalid email or password");
        }
      }
    } catch (error: any) {
      setError(error.message || "Login failed");
    }
  };

  const isSignIn = type === "signin";

  // Show forgot password form if it's a signin and forgot password is triggered
  if (isSignIn && showForgotPassword) {
    return (
      <ForgotPasswordForm
        onFinish={handleForgotPasswordFinish}
        onCancel={handleForgotPasswordCancel}
      />
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        {isSignIn ? t("sign_in_title") : t("sign_up_title")}
      </h2>

      {error && (
        <Alert variant="destructive">
          <LuLoaderCircle size={16} />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">{t("email_label")}</Label>
          <Input
            id="email"
            type="email"
            placeholder={t("email_placeholder")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {/* Employee Email - Only show when piggyback login is enabled */}
        {showPiggybackLogin && (
          <div className="space-y-2">
            <Label htmlFor="employeeEmail">Employee Email *</Label>
            <Input
              id="employeeEmail"
              type="email"
              placeholder="Please enter employee email"
              value={employeeEmail}
              onChange={(e) => setEmployeeEmail(e.target.value)}
              required
            />
          </div>
        )}

        {/* Account Selection - Only show when email is valid and accounts are available */}
        {email && emailRegex.test(email) && accounts.length > 1 && (
          <div className="space-y-2" ref={accountDropdownRef}>
            <Label htmlFor="account">{t("account_select_label")}</Label>
            <div className="relative">
              <div
                className="flex items-center justify-between w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-800 cursor-pointer hover:border-gray-400 dark:hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                onClick={() => setShowAccountDropdown(!showAccountDropdown)}
              >
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {selectedAccount
                    ? selectedAccount.displayName
                    : isLoadingAccounts
                      ? t("loading_accounts")
                      : t("select_account_placeholder")}
                </span>
                <LuChevronDown size={16} />
              </div>

              {showAccountDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                  {accounts.map((account) => (
                    <div
                      key={account.id}
                      className="px-3 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-600 last:border-b-0"
                      onClick={() => handleAccountSelect(account)}
                    >
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {account.displayName}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="space-y-2" style={{ position: "relative" }}>
          <Label htmlFor="password">{t("password_label")}</Label>
          <Input
            type={showPassword ? "text" : "password"}
            id="password"
            placeholder={t("password_placeholder")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <span
            onClick={togglePassword}
            style={{
              position: "absolute",
              right: "10px",
              top: "70%",
              transform: "translateY(-50%)",
              cursor: "pointer",
              color: "#555",
            }}
          >
            {showPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}
          </span>
        </div>

        {isSignIn && (
          <div className="text-right">
            <button
              type="button"
              style={{ color: `#3A71CA` }}
              className="text-sm text-orange-600 hover:text-orange-500"
              onClick={() => setShowForgotPassword(true)}
            >
              {t("forgot_password")}
            </button>
          </div>
        )}

        <Button
          type="submit"
          style={{ backgroundColor: `var(--brand-primary)`, fontWeight: "600" }}
          className="w-full"
          disabled={isBtnNotVisible || isLoading}
        >
          {isLoading
            ? t("loading")
            : isSignIn
              ? t("sign_in_button")
              : t("sign_up_button")}
        </Button>
        <Button
          type="button"
          style={{
            backgroundColor: `#ffffff`,
            color: "var(--brand-primary)",
            border: "1px solid var(--brand-primary)",
            fontWeight: "600",
          }}
          className="w-full"
          onClick={() => {
            const registrationUrl =
              process.env.NEXT_PUBLIC_ENV === "prod"
                ? "https://elifelimo.com/prospective-partner-registration/"
                : "https://sandbox.elifelimo.com/en/prospective-partner-registration";
            window.open(registrationUrl, "_blank");
          }}
        >
          {t("sign_up_button")}
        </Button>
      </form>
    </div>
  );
};

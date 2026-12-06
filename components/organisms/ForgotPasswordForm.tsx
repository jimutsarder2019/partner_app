"use client";

import type React from "react";
import { useState, useRef, useEffect } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Alert, AlertDescription } from "../ui/alert";
import { AlertCircle } from "lucide-react";
import ForgotPassword from "../../services/forgotPassword";
import { useTranslations } from "next-intl";
import { LuChevronDown } from "react-icons/lu";

import {
  fetchAccountsByEmail,
  AccountOption,
} from "../../services/accountService";
import { LetterText } from "@/node_modules_/lucide-react/dist/lucide-react";

interface ForgotPasswordData {
  email: string;
  verificationCode: string;
  password: string;
}

interface ForgotPasswordFormProps {
  onCancel: () => void;
  onFinish: (data: ForgotPasswordData) => void;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  onCancel,
  onFinish,
}) => {
  const { executeForgotRequest } = ForgotPassword();
  const [email, setEmail] = useState("");
  const [emailHash, setEmailHash] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [accounts, setAccounts] = useState<AccountOption[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<AccountOption | null>(
    null,
  );
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(false);
  const accountDropdownRef = useRef<HTMLDivElement>(null);

  const t = useTranslations("auth");

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSeconds(60);

    timerRef.current = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsCodeSent(false);
          setEmail("");
          setVerificationCode("");
          setPassword("");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Fetch accounts when email is valid
  useEffect(() => {
    const fetchAccounts = async () => {
      if (email && emailRegex.test(email)) {
        setIsLoadingAccounts(true);
        setError("");
        try {
          const accountOptions = await fetchAccountsByEmail(email);
          setAccounts(accountOptions);
          if (accountOptions.length > 0) {
            setShowAccountDropdown(true);
            if (accountOptions.length === 1) {
              setSelectedAccount(accountOptions[0]);
            }
          } else {
            setError("Error invalid credentials");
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

  const handleAccountSelect = (account: AccountOption) => {
    setSelectedAccount(account);
    setShowAccountDropdown(false);
  };

  const handleSendCode = async () => {
    if (!email) {
      setError("Please enter your email address");
      return;
    }

    if (accounts.length > 1 && !selectedAccount) {
      setError("Please select an account to continue");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      let payload = {
        email: email,
      } as any;
      if (accounts.length > 1 && selectedAccount && selectedAccount?.id) {
        payload.agencyId = selectedAccount?.id;
      }
      const response = await executeForgotRequest(payload);
      if (typeof response?.data?.emailHash != "undefined") {
        startTimer();
        setEmailHash(response?.data?.emailHash);
        setIsCodeSent(true);
      }
    } catch (error) {
      setError("Failed to send verification code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !verificationCode || !password) {
      setError("Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setIsLoading(true);

    try {
      console.log("Resetting password for:", {
        email,
        verificationCode,
        password,
      });

      let payload = {
        email: email,
        emailHash: emailHash,
        emailVerificationCode: verificationCode,
        password: password,
      } as any;
      if (accounts.length > 1 && selectedAccount && selectedAccount?.id) {
        payload.agencyId = selectedAccount?.id;
      }
      const response = await executeForgotRequest(payload);
      if (response.success) {
        onFinish({ email, verificationCode, password });
      } else {
        setError(response?.data);
      }
    } catch (error) {
      setError("Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center">
        Forgot Password
      </h2>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Account (Email) *</Label>
          <Input
            id="email"
            type="email"
            placeholder="XXXXXXXXXX@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isCodeSent}
          />
        </div>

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

        <div className="space-y-2">
          <Label htmlFor="verificationCode">Verification Code *</Label>
          <div className="flex gap-2">
            <Input
              disabled={!email || isLoading || !isCodeSent}
              id="verificationCode"
              type="text"
              placeholder="Code in your email"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              required
              className="flex-1"
            />
            <Button
              type="button"
              onClick={handleSendCode}
              disabled={!email || isLoading || isCodeSent}
              style={{ backgroundColor: `var(--brand-primary)` }}
              className="px-6"
            >
              {isLoading
                ? "Sending..."
                : isCodeSent
                  ? `${seconds}(s)`
                  : "Send Code"}
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password *</Label>
          <Input
            id="password"
            type="password"
            placeholder="Please enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="space-y-3 pt-4">
          <Button
            type="submit"
            style={{ backgroundColor: `var(--brand-primary)` }}
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? "Processing..." : "Finish"}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            style={{
              borderColor: `var(--brand-primary)`,
              color: `var(--brand-primary)`,
              backgroundColor: "white",
            }}
            className="w-full"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

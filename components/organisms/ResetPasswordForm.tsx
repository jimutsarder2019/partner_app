"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { resetPassword } from "@/services/auth";
import { AuthForm } from "./AuthForm";

export default function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();

  // URL values: /reset-password?email=...&token=...
  const emailFromURL = params.get("email") || "";
  const tokenFromURL = params.get("resetToken") || "";
  const partnerType = params.get("partnerType") || "";

  const [email, setEmail] = useState(emailFromURL);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Validation
    if (!email) {
      return setErrorMsg("Email is required.");
    }
    if (!email.includes("@") || !email.includes(".")) {
      return setErrorMsg("Please enter a valid email address.");
    }
    if (!tokenFromURL) {
      return setErrorMsg("Reset token missing.");
    }
    if (password.length < 6) {
      return setErrorMsg("Password must be at least 6 characters.");
    }
    if (password !== confirmPassword) {
      return setErrorMsg("Passwords do not match.");
    }

    setLoading(true);

    try {
      const result = await resetPassword(
        email,
        password,
        tokenFromURL,
        partnerType
      );

      if (result !== 1) {
        setErrorMsg("Failed to reset password. Please try again.");
        return;
      }

      setSuccessMsg("Password reset successful! Switching to login...");
      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        setShowLoginForm(true);
        setSuccessMsg(null);
        // Update URL without navigation to keep component state
        window.history.replaceState(null, "", "/login");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err?.message || "Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  // If password reset was successful, show login form
  if (showLoginForm) {
    return (
      <div className="w-full max-w-md bg-white rounded-lg shadow p-8">
        <AuthForm type="signin" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-white rounded-lg shadow p-8">
      <h2 className="text-2xl font-semibold mb-6 text-gray-800">
        Reset Password
      </h2>

      {errorMsg && (
        <div className="p-3 mb-4 bg-red-100 text-red-700 rounded text-sm">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-3 mb-4 bg-green-100 text-green-700 rounded text-sm">
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            Account (Email) *{" "}
          </label>
          <input
            type="email"
            readOnly
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border rounded bg-gray-100 text-gray-600 cursor-not-allowed"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            Password *{" "}
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="6 chars or more"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 pr-10 border rounded"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            Confirm Password *
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="6 chars or more"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 pr-10 border rounded"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2 rounded text-white font-medium ${
            loading ? "bg-orange-300" : "bg-orange-500 hover:bg-orange-600"
          }`}
        >
          {loading ? "Processing..." : "Confirm"}
        </button>

        {/* Cancel */}
        <button
          type="button"
          onClick={() => router.push("/login")}
          className="w-full py-2 mt-2 rounded border text-orange-600"
        >
          Cancel
        </button>
      </form>
    </div>
  );
}

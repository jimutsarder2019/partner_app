"use client";

import type React from "react";
import { Logo } from "../atoms/Logo";
import classes from "../../app/signin/signin.module.css";
import { useIsMobile } from "@/hooks/use-mobile";
import { useIsLogin } from "@/hooks/use-is-login";
import languages from "@/data/languages.json";
import languageStore from "@/lib/stores/lib/use-language-store";
import { LuChevronDown } from "react-icons/lu";
import { Locale } from "@/i18n/config";
import { useTransition, useState } from "react";
import { setUserLocale } from "@/services/locale";
import { useTranslations } from "next-intl";

interface AuthLayoutProps {
  children: React.ReactNode;
  onLogoClick?: () => void;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  onLogoClick,
}) => {
  const [, startTransition] = useTransition();
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const isMobile = useIsMobile();
  const { language, setLanguage } = languageStore.getState();
  const t = useTranslations("auth");
  if (!useIsLogin()) {
    return;
  }
  function setLocaleLanguage(value: string) {
    const locale = value as Locale;
    startTransition(() => {
      setUserLocale(locale);
      setLanguage(value);
    });
  }
  return (
    <div className="min-h-screen flex">
      {/* Left side - Hero section with background */}
      <div
        className="hidden w-full lg:flex lg:w-2/3 relative bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url(/images/login-bg.png)" }}
      >
        <div className="relative z-10 flex flex-col justify-center px-12 text-white">
          <div
            style={{ fontSize: `56px` }}
            className="font-bold mb-6 text-orange-500"
          >
            <p>{t("welcome_line_1")}</p>
            <p>{t("welcome_line_2")}</p>
          </div>
          <p className="text-lg leading-relaxed">{t("welcome_description")}</p>
        </div>
      </div>

      {/* Right side - Auth panel */}
      <div
        className={`w-full lg:w-1/3 flex-col bg-white bg-cover bg-center bg-no-repeat ${
          isMobile ? classes.mobileLoginBg : ``
        }`}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6">
          <div onClick={onLogoClick} className="cursor-pointer">
            <Logo />
          </div>
          <div className="relative">
            <div
              className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-300 cursor-pointer hover:text-gray-900 dark:hover:text-white px-2 py-1 rounded"
              onClick={() => setShowLanguageMenu(!showLanguageMenu)}
            >
              <span>
                {
                  Object.entries(languages).find(
                    ([code]) => code === language
                  )?.[1]
                }
              </span>
              <LuChevronDown size={16} />
            </div>

            {showLanguageMenu && (
              <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 border border-gray-200 dark:border-gray-600">
                {Object.entries(languages).map(([code, name]) => (
                  <button
                    key={code}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => {
                      setShowLanguageMenu(false);
                      setLocaleLanguage(code);
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {isMobile && (
          <div
            style={{ fontSize: `30px` }}
            className="font-bold text-orange-500 flex-1 items-center justify-center22 px-6"
          >
            <p>{t("welcome_line_1")}</p>
            <p>{t("welcome_line_2")}</p>
          </div>
        )}

        {/* Form content */}
        <div
          style={{ marginTop: isMobile ? `50px` : `100px` }}
          className="flex-1 flex items-center justify-center px-6"
        >
          <div
            className={`w-full max-w-md ${isMobile ? classes.mobileForm : ``}`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

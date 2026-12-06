"use client";

import languages from "@/data/languages.json";
import { useIsMobile } from "@/hooks/use-mobile";
import { Locale } from "@/i18n/config";
import languageStore from "@/lib/stores/lib/use-language-store";
import loginStore from "@/lib/stores/lib/use-login-store";
import { setUserLocale } from "@/services/locale";
import { LuChevronDown, LuMenu, LuMoon, LuSun, LuX } from "react-icons/lu";
import { useTranslations } from "next-intl";
import type React from "react";
import { useEffect, useState, useTransition } from "react";
import { FaRegUser } from "react-icons/fa6";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { Logo } from "../atoms/Logo";
import { useRouter } from "next/navigation";

interface DashboardHeaderProps {
  onMobileMenuToggle: () => void;
  isMobileMenuOpen: boolean;
  onMobileUserMenuToggle?: () => void;
  isMobileUserMenuOpen?: boolean;
  openBookARideAccountsModal: () => void;
  isBookARideVisible?: boolean;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  onMobileMenuToggle,
  isMobileMenuOpen,
  onMobileUserMenuToggle,
  isMobileUserMenuOpen,
  openBookARideAccountsModal,
  isBookARideVisible,
}) => {
  const [, startTransition] = useTransition();
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();
  const { language, setLanguage } = languageStore.getState();
  const t = useTranslations("nav");
  const { fleet_name, unified_id } = loginStore.getState();
  const router = useRouter();
  console.log(isBookARideVisible);

  // Prevent hydration mismatch by only rendering store values after hydration
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  function setLocaleLanguage(value: string) {
    const locale = value as Locale;
    startTransition(() => {
      setUserLocale(locale);
      setLanguage(value);
    });
  }

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 px-6 py-3">
      <div className="flex items-center w-full">
        {isMobile && (
          <div className="flex items-center justify-between w-full">
            <button
              className="lg:hidden p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={onMobileMenuToggle}
              aria-label="Toggle navigation"
            >
              {isMobileMenuOpen ? <LuX size={24} /> : <LuMenu size={24} />}
            </button>
            {isBookARideVisible && (
              <button
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                onClick={openBookARideAccountsModal}
              >
                {t("book_a_ride")}
              </button>
            )}
            <button
              className="lg:hidden p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              onClick={onMobileUserMenuToggle}
              aria-label="Toggle navigation"
            >
              {isMobileUserMenuOpen ? <LuX size={24} /> : <FaRegUser />}
            </button>
          </div>
        )}
        {!isMobile && (
          <div className="flex items-center space-x-4">
            <Logo />
            {isBookARideVisible && (
              <button
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                onClick={openBookARideAccountsModal}
              >
                {t("book_a_ride")}
              </button>
            )}
          </div>
        )}

        {!isMobile && (
          <div className="hidden md:block text-left pl-8">
            <div className="text-sm font-medium text-gray-900 dark:text-white">
              {isHydrated ? fleet_name || "Loading..." : "Loading..."}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 text-left">
              {t("partner_id")}:{" "}
              {isHydrated ? (unified_id.length > 0 ? unified_id : "_") : "_"}
            </div>
          </div>
        )}

        {!isMobile && (
          <div className="flex items-center space-x-4 ml-auto">
            {/* Language Selector */}
            <div className="relative">
              <div
                className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-300 cursor-pointer hover:text-gray-900 dark:hover:text-white px-2 py-1 rounded"
                onClick={() => setShowLanguageMenu(!showLanguageMenu)}
              >
                <span>
                  {
                    Object.entries(languages).find(
                      ([code]) => code === language,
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

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              aria-label="Toggle dark mode"
            >
              {theme === "light" ? (
                <LuMoon
                  size={18}
                  className="text-gray-600 dark:text-gray-300"
                />
              ) : (
                <LuSun size={18} className="text-gray-600 dark:text-gray-300" />
              )}
            </button>

            {/* User Info with Dropdown */}
            <div className="relative">
              <div
                className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded-lg"
                onClick={() => setShowUserMenu(!showUserMenu)}
              >
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  <span className="font-medium">Hi, {user?.email}</span>
                </div>
                <LuChevronDown
                  size={16}
                  className="text-gray-400 dark:text-gray-500"
                />
              </div>
              {user?.empEmail && (
                <div
                  className="px-2 text-xs"
                  style={{ color: `#ff8c1a`, fontWeight: `600` }}
                >
                  {t("logged_in_by")} {user?.empEmail}
                </div>
              )}

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 border border-gray-200 dark:border-gray-600">
                  <button
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => router.push("/change-password")}
                  >
                    {t("change_password")}
                  </button>
                  <button
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => {
                      setShowUserMenu(false);
                      logout();
                    }}
                  >
                    {t("sign_out")}
                  </button>
                </div>
              )}
            </div>

            {/* User Avatar */}
          </div>
        )}
      </div>
    </header>
  );
};

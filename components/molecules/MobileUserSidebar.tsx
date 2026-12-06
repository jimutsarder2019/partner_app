"use client";

import type React from "react";
import Link from "next/link";
import { AiFillMoon, AiFillSun } from "react-icons/ai";
import { ChevronRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import languageStore from "@/lib/stores/lib/use-language-store";
import languagesData from "@/data/languages.json";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import loginStore from "@/lib/stores/lib/use-login-store";

const languages: { [key: string]: string } = languagesData;

interface MobileUserSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  toggleLanguageMenu: () => void;
}

export const MobileUserSidebar: React.FC<MobileUserSidebarProps> = ({
  isOpen,
  onClose,
  toggleLanguageMenu,
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { language } = languageStore.getState();
  const [isHydrated, setIsHydrated] = useState(false);
  const { fleet_name, unified_id } = loginStore.getState();
  const t = useTranslations("nav");

  const handleLanguageClick = () => {
    toggleLanguageMenu();
  };

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  return (
    <div
      className={`absolute ${
        isOpen ? "block" : "hidden"
      } z-50 lg:hidden w-full h-full`}
    >
      <div
        className={`w-full h-full
        left-0 z-50 bg-gray-50 dark:bg-gray-900 shadow-lg transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
      >
        <nav className="">
          <ul className="space-y-1">
            <li key="user-info">
              <div className="relative p-[20px] bg-linear-to-b from-orange-200 from-10% to-white to-70%">
                <div
                  className={`
                    flex items-center px-6 py-3 text-sm font-medium transition-colors duration-200 relative
                  `}
                >
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {t("hi")},
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 text-left">
                      {user?.email}
                    </div>
                    {user?.empEmail && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 text-left">
                        {t("logged_in_by")} {user?.empEmail}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </li>
            <li key="account">
              <hr />
              <div className="relative py-[20px]">
                <div
                  className={`
                    flex items-center px-6 py-3 text-sm font-medium transition-colors duration-200 relative
                  `}
                >
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {isHydrated ? fleet_name || "Loading..." : "Loading..."}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 text-left">
                      {t("partner_id")}:{" "}
                      {isHydrated
                        ? unified_id.length > 0
                          ? unified_id
                          : "_"
                        : "_"}
                    </div>
                  </div>
                </div>
              </div>
            </li>
            <li key="lang-toggle">
              <hr />
              <div className="relative py-[20px] dark:text-white">
                <button
                  className={`w-full
                          flex items-center justify-between px-6 py-3 text-sm font-medium transition-colors duration-200 relative
                        `}
                  onClick={handleLanguageClick}
                >
                  <span>{languages[language]}</span>
                  <ChevronRight className="w-4 h-4 mr-3 text-gray-400 dark:text-gray-500" />
                </button>
              </div>
            </li>
            <li key="theme-toggle">
              <hr />
              <div className="relative py-[20px] dark:text-white">
                <button
                  className={` w-full
                          flex items-center justify-between px-6 py-3 text-sm font-medium transition-colors duration-200 relative
                        `}
                  onClick={toggleTheme}
                >
                  <span>
                    {theme === "light" ? t("night_mode") : t("light_mode")}
                  </span>
                  <div className="h-8 w-8 flex items-center justify-center rounded-full bg-black dark:bg-white">
                    {theme === "light" ? (
                      <AiFillMoon color="var(--brand-primary)" />
                    ) : (
                      <AiFillSun color="var(--brand-primary)" />
                    )}
                  </div>
                </button>
              </div>
            </li>
            <li key="signout">
              <hr />
              <div className="relative py-[20px] dark:text-white">
                <Link
                  href=""
                  className={`
                          flex items-center px-6 py-3 text-sm font-medium transition-colors duration-200 relative
                        `}
                  onClick={logout}
                >
                  <span>{t("sign_out")}</span>
                </Link>
              </div>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
};

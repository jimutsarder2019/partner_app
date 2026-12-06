"use client";

import { useEffect, useState } from "react";
import { CurrencyTab } from "../molecules/CurrencyTab";
import { NotificationsTab } from "../molecules/NotificationsTab";
import { SubAccountTab } from "../molecules/SubAccountTab";
import { Services } from "../molecules/Services";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslations } from "next-intl";
import { FiBell } from "react-icons/fi";
import { HiOutlineUserGroup } from "react-icons/hi";
import { PiGlobeStandBold } from "react-icons/pi";
import { BiCar } from "react-icons/bi";
import { IconType } from "react-icons";

const ICON_ONLY_BREAKPOINT = 450;

function useIsNarrow() {
  const [isNarrow, setIsNarrow] = useState<boolean>(false);

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${ICON_ONLY_BREAKPOINT - 1}px)`);
    const onChange = () => setIsNarrow(mql.matches);
    mql.addEventListener("change", onChange);
    setIsNarrow(mql.matches);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isNarrow;
}

interface AccountDetailTabsProps {
  account: any;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function AccountDetailTabs({
  account,
  activeTab,
  setActiveTab,
}: AccountDetailTabsProps) {
  const isMobile = useIsMobile();
  const iconOnly = useIsNarrow();
  const t = useTranslations("accounts");

  const tabs: { id: string; label: string; icon: IconType }[] = [
		{ id: "notifications", label: t("notifications"), icon: FiBell },
		{ id: "currency", label: "Currency & Language", icon: PiGlobeStandBold },
		{ id: "subaccount", label: t("sub_account"), icon: HiOutlineUserGroup },
	];

  if (account.account_config_type == "Non-API Account") {
    tabs.push({ id: "services", label: t("services"), icon: BiCar });
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "notifications":
        return <NotificationsTab account={account} />;
      case "currency":
        return <CurrencyTab account={account} />;
      case "subaccount":
        return <SubAccountTab account={account} />;
      case "services":
        return <Services account={account} />;
      default:
        return <CurrencyTab account={account} />;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav
          className={`flex ${iconOnly ? "justify-around px-2" : isMobile ? "space-x-2 px-2" : "space-x-8 px-6"}`}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                title={tab.label}
                aria-label={tab.label}
                className={`py-4 ${iconOnly ? "px-2 flex-1 flex items-center justify-center" : "mr-5 px-1"} border-b-2 font-medium text-sm transition-colors ${
                  isActive
                    ? "border-orange-500 text-orange-600 dark:text-orange-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                {iconOnly ? <Icon size={22} /> : tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className={`p-${isMobile ? 3 : 6}`}>{renderTabContent()}</div>
    </div>
  );
}

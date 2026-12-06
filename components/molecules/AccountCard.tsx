"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Pencil,
  ClipboardList,
} from "lucide-react";
import { AccountsTable } from "../organisms/AccountsTable";
import { Account } from "@/lib/types/account";
import { useTranslations } from "next-intl";
import { useIsMobile } from "@/hooks/use-mobile";
import Switch from "react-switch";
import { useBranding } from "@/contexts/BrandingContext";
import "react-tooltip/dist/react-tooltip.css";
import { Tooltip as ReactTooltip } from "react-tooltip";

import Loading from "@/shared/components/loading";

interface AccountCardProps {
  account: Account;
  onEdit: () => void;
  statusChangeId: any;
  onStatusChange: () => void;
  onViewDetails: () => void;
}

export function AccountCard({
  account,
  onEdit,
  statusChangeId,
  onStatusChange,
  onViewDetails,
}: AccountCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const t = useTranslations("accounts");
  const isMobile = useIsMobile();
  const { primaryColor } = useBranding();

  const switchLoader = (id: number) => {
    return statusChangeId === id ? true : false;
  };

  return (
    <div className="bg-gray-100 dark:bg-gray-800 rounded-lg mb-4">
      <div className="p-4">
        <div
          className={
            isMobile ? `flex flex-col` : `flex items-center justify-between`
          }
        >
          <div className="flex-1">
            <div className="flex items-start gap-3 mb-2">
              <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-200 flex items-start gap-2">
                {/* {t("account_number").toUpperCase().split(" ").join("")} */}
                {account.unified_id}
              </h3>
              <span className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                -
              </span>
              <h3 className="font-semibold text-gray-600 dark:text-gray-200">
                {account.name}
              </h3>
            </div>
          </div>

          <div
            className={
              isMobile
                ? "flex justify-between gap-2 items-center"
                : "flex items-center gap-2"
            }
          >
            {account?.account_type != "partner" &&
              !switchLoader(account?.id) && (
                <label
                  className="flex items-center"
                  data-tooltip-id={`switch-tooltip-trigger-${account?.id}`}
                >
                  <Switch
                    onChange={onStatusChange}
                    checked={account.status === "140048392" ? false : true}
                    checkedIcon={false}
                    uncheckedIcon={false}
                    className="react-switch-checkbox mr-4"
                    onColor={primaryColor}
                    height={isMobile ? 26 : 28}
                    width={56}
                    handleDiameter={20}
                  />
                </label>
              )}
            <ReactTooltip
              id={`switch-tooltip-trigger-${account?.id}`}
              content="Account status"
            />
            {switchLoader(account?.id) && <Loading />}
            <button
              onClick={onEdit}
              className="flex items-center gap-1 px-3 py-1 text-md text-orange-500 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded"
              style={{ fontSize: 14, cursor: `pointer` }}
            >
              <Pencil size={14} />
              {t("edit")}
            </button>
            <button
              onClick={onViewDetails}
              className="flex items-center gap-1 px-3 py-1 text-md text-orange-500 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded"
              style={{ fontSize: 14, cursor: `pointer` }}
            >
              <ClipboardList size={14} />
              {t("account_details")}
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
          </div>
        </div>
        <div>
          <hr className="my-2 w-full h-[1px] bg-gray-300 dark:bg-gray-700" />
          <p className="text-[14px] font-bold text-gray-700 dark:text-gray-200 mb-3">
            {account.account_config_type}
          </p>

          <div className="flex flex-wrap gap-2 mb-3">
            {account.badges.map((badge, index) => (
              <div
                key={index}
                className="px-2 py-1 text-xs flex items-center text-gray-700 dark:text-gray-200"
                style={{ fontSize: 14 }}
              >
                <div className="w-[12px] h-[12px] bg-orange-500 rounded-full mr-1"></div>
                {badge}
              </div>
            ))}
          </div>
        </div>

        {isExpanded && (
          <div className="mt-4 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {t("country")}:
                </span>
                <span className="ml-2 text-gray-600 dark:text-gray-400">
                  {account.country || "_"}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {t("city")}:
                </span>
                <span className="ml-2 text-gray-600 dark:text-gray-400">
                  {account.town || "_"}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {t("address")}:
                </span>
                <span className="ml-2 text-gray-600 dark:text-gray-400">
                  {account.formatted_address || "_"}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {t("postal_code")}:
                </span>
                <span className="ml-2 text-gray-600 dark:text-gray-400">
                  {account.postal_code || "_"}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {t("tax_number")}:
                </span>
                <span className="ml-2 text-gray-600 dark:text-gray-400">
                  {account.tax_number || "_"}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {t("pricing")}:
                </span>
                <span className="ml-2 text-gray-600 dark:text-gray-400">
                  {account.pricing_info || "_"}
                </span>
              </div>
            </div>
            <div className="mt-3">
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {t("commission_structure")}:
              </span>
              <span className="ml-2 text-gray-600 dark:text-gray-400">
                Base: {account.commission_structure_base || "_"}
              </span>
            </div>
            {account.commission_structure_tiers.length > 0 && (
              <AccountsTable tiers={account.commission_structure_tiers} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

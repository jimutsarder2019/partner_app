"use client";

import { useGetAllAccounts } from "@/hooks/use-accounts";
import { useIsMobile } from "@/hooks/use-mobile";
import pageStore from "@/lib/stores/lib/use-page-store";
import Loading from "@/shared/components/loading";
import { LuX } from "react-icons/lu";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { FaChevronRight } from "react-icons/fa6";

interface BookARideAccountListModalProps {
  isOpen: boolean;
  onClose: () => void;
  setBookARideVisible: (value: boolean) => void;
}

interface Account {
  unified_id: string;
  name: string;
  b2bpartner_id: string;
  wl_website: string;
  wl_address: string;
  wl_json: { elife_url?: string; wl_url?: string; published?: number } | null;
  account_type: string;
  page_setting: string | null;
  subsidiary_id: number;
  subsidiary_name: string;
}

function buildBookRideQuery(account: Account): string {
  const ses = localStorage.getItem("ses") || "";
  const creditAgent =
    localStorage.getItem("is_admin") === "1" ? "true" : "false";
  return new URLSearchParams({
    ses,
    b2bpartner_id: String(account.b2bpartner_id),
    account_type: account.account_type,
    credit_agent: creditAgent,
    // partner_name: account.name ?? "",
  }).toString();
}

export function BookARideAccountListModal({
  isOpen,
  onClose,
  setBookARideVisible,
}: BookARideAccountListModalProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const t = useTranslations("nav");
  const [pageReady, setPageReady] = useState(true);
  const isMobile = useIsMobile();
  const { stage } = pageStore.getState();

  useEffect(() => {
    const getAccounts = async () => {
      const data = await useGetAllAccounts();
      setAccounts(data.accounts);
      setPageReady(true);
      const hasApiKey = data.accounts.some(
        (item: any) => item.api_key === "false",
      );
      setBookARideVisible(hasApiKey);
      if (data.accounts.length === 1 && isOpen) {
        onClose();
        openBookingPage(data.accounts[0]);
      }
    };

    getAccounts();
  }, [isOpen]);

  const openBookingPage = (account: Account) => {
    const wlJson = account.wl_json ? account.wl_json : null;
    const pageSettingJson = account.page_setting
      ? JSON.parse(account.page_setting)
      : null;
    // if (pageSettingJson && pageSettingJson.elife_url) {
    //   window.open(pageSettingJson.elife_url, "_blank");
    // } else if (pageSettingJson && pageSettingJson.existing_company_url) {
    //   window.open(pageSettingJson.existing_company_url, "_blank");
    // } else if (wlJson && wlJson.elife_url && wlJson.published === 1) {
    //   window.open(wlJson.elife_url, "_blank");
    // } else if (wlJson && wlJson.wl_url && wlJson.published === 1) {
    //   window.open(wlJson.wl_url, "_blank");
    if (stage === "dev" && account.subsidiary_id === 4) {
      window.open(
        `${process.env.NEXT_PUBLIC_BOOK_RIDE_URL_CHINESE}?${buildBookRideQuery(account)}`,
        "_blank",
      );
    } else if (stage === "dev") {
      window.open(
        `${process.env.NEXT_PUBLIC_BOOK_RIDE_URL}?${buildBookRideQuery(account)}`,
        "_blank",
      );
    } else if (stage === "prod" && account.subsidiary_id === 4) {
      window.open(
        `${process.env.NEXT_PUBLIC_PROD_BOOK_RIDE_URL_CHINESE}?${buildBookRideQuery(account)}`,
        "_blank",
      );
    } else if (stage === "prod") {
      window.open(
        `${process.env.NEXT_PUBLIC_PROD_BOOK_RIDE_URL}?${buildBookRideQuery(account)}`,
        "_blank",
      );
    }
  };

  const RenderAccountCard = ({ account }: { account: Account }) => {
    return (
      <div
        className="flex items-center justify-between border border-gray-200 dark:border-gray-700 rounded p-4"
        onClick={() => openBookingPage(account)}
        style={{ cursor: "pointer" }}
      >
        <div>
          <h3 className="text-lg font-md">{account.name}</h3>
          <div className="text-sm text-gray-500 flex items-center">
            <span>
              {t("account_id")}: {account.unified_id}
            </span>
            {account.wl_website === "true" && (
              <div className="bg-orange-400 dark:bg-orange-400 mx-4 p-1 rounded-[8px] text-white">
                {t("white_label")}
              </div>
            )}
          </div>
        </div>
        <div>
          <FaChevronRight />
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 bg-gray-800/70 flex ${isMobile ? "items-end" : "items-center"} justify-center z-50`}
    >
      {pageReady ? (
        <div
          className={`bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full ${
            !isMobile ? "mx-[200px]" : "mt-4 overflow-y-scroll mx-0"
          }`}
          style={isMobile ? { maxHeight: "80%" } : {}}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {t("select_account_for_booking")}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <LuX size={20} />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 space-y-4 max-h-[500px] overflow-scroll">
            {accounts
              .filter((account) => account.account_type !== "partner")
              .map((account) => (
                <RenderAccountCard
                  key={account.b2bpartner_id}
                  account={account}
                />
              ))}
          </div>
        </div>
      ) : (
        <Loading />
      )}
    </div>
  );
}

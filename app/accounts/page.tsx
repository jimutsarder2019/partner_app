"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "../../components/organisms/DashboardLayout";
import { AccountCard } from "../../components/molecules/AccountCard";
import Loading from "@/shared/components/loading";
import { EditAccountModal } from "../../components/organisms/EditAccountModal";
import { AccountStatusConfirmModal } from "../../components/organisms/AccountStatusConfirmModal";
import { useGetAccounts } from "@/hooks/use-accounts";
import { Account } from "@/lib/types/account";
import pageStore from "@/lib/stores/lib/use-page-store";
import { useTranslations } from "next-intl";
import { callApi } from "../../lib/callApi";
import { useUserGuide } from "@/contexts/UserGuideContext";
import { BsFillInfoCircleFill } from "react-icons/bs";
import { useIsLogin } from "@/hooks/use-is-login";
import { useCreateNotes } from "@/hooks/use-create-notes";

export default function AccountsPage() {
  const [pageReady, setPageReady] = useState(false);
  const [isErr, setIsErr] = useState(false);

  const [statusChangeId, setStatusChangeId] = useState(null);
  const { setSelectedAccount } = pageStore.getState();

  const [editableAccount, setEditableAccount] = useState<Account | null>(null);
  const [statusChagedAccount, setStatusChagedAccount] =
    useState<Account | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [currentPage, setCurrentPage] = useState<{
    current: number;
    lastViewed: number;
  }>({
    current: 1,
    lastViewed: 0,
  });

  const [checked, setChecked] = useState(false);
  const [accStatus, setAccStatus] = useState("");
  const router = useRouter();
  const t = useTranslations("accounts");
  const tGeneric = useTranslations("generic");

  const { setPage, setIsUserGuideModalOpen } = useUserGuide();

  useEffect(() => {
    const fetchAccounts = async () => {
      const data = await useGetAccounts(currentPage.current);
      if (checked) {
        setAccounts(data.accounts);
      } else {
        setAccounts((prev) => [...prev, ...data.accounts]);
      }
      setTotalPages(data.totalPages === 0 ? 1 : data.totalPages);
      setPageReady(true);
      setChecked(false);
      setCurrentPage((prev) => ({ ...prev, lastViewed: prev.current }));
    };

    currentPage.current > currentPage.lastViewed && setPageReady(false);
    currentPage.current > currentPage.lastViewed && fetchAccounts();
    checked && fetchAccounts();
  }, [currentPage.current, checked]);

  const handleEditAccount = (account: any) => {
    setEditableAccount(account);
  };

  // Added router navigation to account detail page
  const handleViewAccountDetails = (account: any) => {
    setSelectedAccount(account);
    router.push(`/accounts/${account.id}`);
  };

  const handleSaveAccount = (updatedAccount: any) => {
    console.log(updatedAccount);

    setAccounts((prev) =>
      prev.map((account) =>
        account.id === updatedAccount.id ? updatedAccount : account,
      ),
    );
  };

  const handleCloseModal = () => {
    setEditableAccount(null);
  };

  const handleStatusCloseModal = () => {
    setStatusChagedAccount(null);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage((prev) => ({ ...prev, current: newPage }));
    }
  };

  const renderAccountsPagination = () => {
    return (
      accounts.length > 0 && (
        <nav className="flex justify-start mt-4 items-center">
          <button
            className="px-4 py-2 text-orange-500"
            onClick={() => handlePageChange(currentPage.current - 1)}
            disabled={currentPage.current === 1}
          >
            {tGeneric("prev")}
          </button>
          <div>
            {currentPage.current} / {totalPages}
          </div>
          <button
            className="px-4 py-2 text-orange-500"
            onClick={() => handlePageChange(currentPage.current + 1)}
            disabled={currentPage.current === totalPages}
          >
            {tGeneric("next")}
          </button>
        </nav>
      )
    );
  };

  const handleStatusChange = (account: any) => {
    setIsErr(false);
    setStatusChagedAccount(account);
  };

  const handleStatusSaveAccount = () => {
    setIsErr(false);
    let _status =
      parseInt(statusChagedAccount?.status) === 140048391
        ? "inactive"
        : "active";
    if (_status != accStatus) {
      setIsErr(true);
      return;
    } else {
      setAccStatus("");
    }
    setStatusChangeId(statusChagedAccount?.id);
    setChecked(!checked);
    statusUpdate({
      sql: 134679412,
      version: "1.1",
      account_type: statusChagedAccount?.account_type,
      status:
        parseInt(statusChagedAccount?.status) === 140048392
          ? 140048391
          : 140048392,
      id: statusChagedAccount?.id,
    });
  };

  const statusUpdate = async ({
    sql,
    version,
    account_type,
    status,
    id,
  }: {
    sql: number;
    version: string;
    account_type: string;
    status: number;
    id: number;
  }) => {
    try {
      const params = {
        sql,
        version,
        account_type,
        status,
        id,
      };
      const _res = await callApi(params);
      if (_res.msg) {
        setChecked(true);
        setStatusChangeId(null);
        setStatusChagedAccount(null);
        let _stsT = params?.status === 140048391 ? "activated" : "deactivated";
        await useCreateNotes(`Account ${params?.id} is ${_stsT}`);
      }
    } catch (error) {
      //TODO::
    }
  };

  if (!useIsLogin()) {
    return;
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          {t("accounts")}
          <button
            className="px-3 hover:cursor-pointer"
            onClick={() => {
              setPage("accounts");
              setIsUserGuideModalOpen(true);
            }}
          >
            <BsFillInfoCircleFill color="var(--brand-primary)" size={18} />
          </button>
        </h1>
      </div>

      {pageReady && (
        <div className="space-y-4">
          {accounts.length > 0 ? (
            accounts
              .slice(0, 5)
              .map((account) => (
                <AccountCard
                  account={account}
                  statusChangeId={statusChangeId}
                  onEdit={() => handleEditAccount(account)}
                  onStatusChange={() => handleStatusChange(account)}
                  onViewDetails={() => handleViewAccountDetails(account)}
                  key={account.id}
                />
              ))
          ) : (
            <p className="text-gray-600 dark:text-gray-300">
              {tGeneric("no_result_found")}
            </p>
          )}
        </div>
      )}

      {!pageReady && <Loading />}

      {renderAccountsPagination()}
      <EditAccountModal
        account={editableAccount}
        isOpen={!!editableAccount}
        onClose={handleCloseModal}
        onSave={handleSaveAccount}
      />
      <AccountStatusConfirmModal
        account={statusChagedAccount}
        isOpen={!!statusChagedAccount}
        onClose={handleStatusCloseModal}
        onSave={handleStatusSaveAccount}
        onStatusInput={setAccStatus}
        isError={isErr}
      />
    </DashboardLayout>
  );
}

"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import Loading from "@/shared/components/loading";
import { useIsMobile } from "@/hooks/use-mobile";

interface AccountStatusConfirmModalProps {
  account: any;
  isOpen: boolean;
  onClose: () => void;
  onStatusInput: (value: any) => void;
  onSave: (updatedAccount: any) => void;
  isError: boolean;
}

export function AccountStatusConfirmModal({
  account,
  isOpen,
  onClose,
  onSave,
  onStatusInput,
  isError,
}: AccountStatusConfirmModalProps) {
  const [pageReady, setPageReady] = useState(true);
  const isMobile = useIsMobile();
  const [accountChangeStatus, setAccountChangeStatus] = useState("");
  const [accStatus, setAccStatus] = useState("");

  const handleSave = (value: any) => {
    onStatusInput?.(value);
    setAccStatus?.(value);
  };

  useEffect(() => {
    if (account) {
      setAccStatus?.("");
      setAccountChangeStatus(
        parseInt(account.status) === 140048391 ? "inactive" : "active"
      );
    }
  }, [account]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 bg-gray-800/70 flex ${
        isMobile ? "items-end" : "items-center"
      } justify-center z-50`}
    >
      {pageReady ? (
        <div
          className={`bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full ${
            !isMobile ? "mx-4 max-w-md" : "mt-4 overflow-y-scroll mx-0"
          }`}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Are you sure?
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X size={20} />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Are you sure you want to {accountChangeStatus} this account?
                This action can't be undone. We will {accountChangeStatus} your
                account. Type '{accountChangeStatus}' to confirm.
              </label>
              {isError && (
                <p className="text-sm" style={{ color: `#FF0000` }}>
                  Please type '{accountChangeStatus}'
                </p>
              )}
              <div className="flex mt-2">
                <input
                  type="text"
                  value={accStatus}
                  onChange={(e) => handleSave(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="p-6 flex justify-end">
            <button
              onClick={onSave}
              className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Yes, {accountChangeStatus} it
            </button>
          </div>
        </div>
      ) : (
        <Loading />
      )}
    </div>
  );
}

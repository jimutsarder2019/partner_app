"use client";
import { useParams } from "next/navigation";
import { DashboardLayout } from "../../../components/organisms/DashboardLayout";
import { AccountDetailTabs } from "../../../components/organisms/AccountDetailTabs";
import pageStore from "@/lib/stores/lib/use-page-store";
import { useUserGuide } from "@/contexts/UserGuideContext";
import { BsFillInfoCircleFill } from "react-icons/bs";
import { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";

export default function AccountDetailPage() {
	const params = useParams();
	// const accountId = params.id as string
	const { selectedAccount } = pageStore.getState();
	const [activeTab, setActiveTab] = useState("currency");
	const { setPage, setIsUserGuideModalOpen } = useUserGuide();
	const t = useTranslations("accounts");

	if (!selectedAccount) {
		return (
			<DashboardLayout>
				<div className="text-center py-8">
					<h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">{t("account_not_found")}</h1>
					<p className="text-gray-600 dark:text-gray-400">{t("account_not_found_description")}</p>
				</div>
			</DashboardLayout>
		);
	}

	return (
		<DashboardLayout>
			<div className="mb-6">
				<div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
					<Link className="text-orange-500" href="/accounts">{t("accounts")}</Link> / {t(activeTab)}
				</div>
				<h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">
					{selectedAccount.unified_id} - {selectedAccount.name}
					<button
						className="px-3 hover:cursor-pointer"
						onClick={() => {
							setPage("account_details");
							setIsUserGuideModalOpen(true);
						}}
					>
						<BsFillInfoCircleFill color="var(--brand-primary)" size={18} />
					</button>
				</h1>
				{/* <p className="text-gray-600 dark:text-gray-400">Parent Account: {selectedAccount.parentAccount}</p> */}
			</div>

			<AccountDetailTabs account={selectedAccount} activeTab={activeTab} setActiveTab={setActiveTab} />
		</DashboardLayout>
	);
}

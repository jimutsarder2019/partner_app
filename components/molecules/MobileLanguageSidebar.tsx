"use client";

import type React from "react";
import languageStore from "@/lib/stores/lib/use-language-store";
import languagesData from "@/data/languages.json";
import { useTranslations } from "next-intl";
import { Locale } from "@/i18n/config";

import { FaArrowLeftLong } from "react-icons/fa6";
import { setUserLocale } from "@/services/locale";
import { startTransition } from "react";

const languages: { [key: string]: string } = languagesData;

interface MobileLanguageSidebarProps {
	isOpen: boolean;
	onClose: () => void;
	toggleLanguageMenu: () => void;
}

export const MobileLanguageSidebar: React.FC<MobileLanguageSidebarProps> = ({
	isOpen,
	onClose,
	toggleLanguageMenu,
}) => {
	const { setLanguage } = languageStore.getState();
	const t = useTranslations("nav");

	const handleLanguageClick = (lang: string) => {
		const locale = lang as Locale;
		startTransition(() => {
			setUserLocale(locale);
			setLanguage(locale);
		});
		toggleLanguageMenu();
	};

	return (
		<div className={`fixed ${isOpen ? "block" : "hidden"} z-50 lg:hidden w-full h-full top-0 left-0`}>
			<div
				className={`w-full h-full
        left-0 z-50 bg-gray-50 dark:bg-gray-900 shadow-lg transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
			>
				<nav className="">
					<div>
						<div className="flex items-center justify-between p-[20px]">
							<div className="text-sm font-medium text-gray-900 dark:text-white" onClick={onClose}>
								<FaArrowLeftLong />
							</div>
							<div className="text-sm font-medium text-gray-900 dark:text-white">{t("language")}</div>
							<div className="text-sm font-medium text-gray-900 dark:text-white"></div>
						</div>
					</div>
					<ul className="space-y-1 overflow-y-auto h-[calc(100vh-72px)]">
						{Object.values(languages).map((lang) => (
							<li
								key={lang}
								onClick={() => handleLanguageClick(Object.keys(languages).find((key) => languages[key] === lang) || "")}
							>
								<hr />
								<div className="relative py-[20px]">
									<div
										className={`
                    flex items-center px-6 py-3 text-sm font-medium transition-colors duration-200 relative
                  `}
									>
										<div>
											<div className="text-sm font-medium text-gray-900 dark:text-white">{lang}</div>
										</div>
									</div>
								</div>
							</li>
						))}
					</ul>
				</nav>
			</div>
		</div>
	);
};

"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";

import { useTranslations } from "next-intl";
import { useIsMobile } from "@/hooks/use-mobile";
import userGuideDataJson from "@/data/user_guide.json";

const userGuideData: { [key: string]: UserGuideData } = userGuideDataJson;

interface Steps {
	[stepKey: string]: {
		text: string;
		steps?: Steps;
	};
}

interface UserGuideData {
	text?: string;
	tabs?: {
		[tabKey: string]: {
			title?: string;
			text?: string;
			steps?: Steps;
		};
	};
	steps?: Steps;
}

interface UserGuideModalProps {
	page: string;
	isOpen: boolean;
	onClose: () => void;
}

export function UserGuideModal({ page, isOpen, onClose }: UserGuideModalProps) {
	const t = useTranslations("user_guide");
	const [currentPage, setCurrentPage] = useState<string>(page);
	const [currentPageData, setCurrentPageData] = useState<UserGuideData>({});
	const [activeTab, setActiveTab] = useState<string>(Object.keys(currentPageData.tabs || {})[0] || "");
	const isMobile = useIsMobile();

	useEffect(() => {
		setCurrentPage(page);
		setCurrentPageData(userGuideData[page] || {});
		setActiveTab(Object.keys(userGuideData[page]?.tabs || {})[0] || "");
	}, [page]);

	if (!isOpen) return null;

	const renderText = ({ text }: { text: string }) => {
		return (
			<>
				<p className="text-sm font-medium text-gray-700 whitespace-pre-wrap">{t(text)}</p>
			</>
		);
	};

	const renderSteps = ({ steps }: { steps: Steps }) => {
		const typeofFirstKey = Object.keys(steps)[0];
		const listStyle =
			typeofFirstKey === "1"
				? "list-decimal"
				: typeofFirstKey === "a"
				? "list-[lower-alpha]"
				: typeofFirstKey === "i"
				? "list-[lower-roman]"
				: "list-disc";
		return (
			<ol className={`${listStyle} list-inside mt-2 space-y-1 ml-4`}>
				{Object.entries(steps).map(([stepKey, stepValue]) => (
					<li key={stepKey} className="text-justify m-2 text-sm text-gray-700">
						{t(`${stepValue.text}`)}
						{stepValue.steps && renderSteps({ steps: stepValue.steps })}
					</li>
				))}
			</ol>
		);
	};

	const renderTabs = ({ tabs }: { tabs: UserGuideData["tabs"] }) => {
		return (
			<div className="mt-4 overflow-y-auto max-h-96">
				<div className="flex">
					{tabs &&
						Object.keys(tabs).map((tabKey) => (
							<button
								key={tabKey}
								className={`mr-2 mb-2 px-3 py-1 text-xs rounded-md ${
									activeTab === tabKey ? "bg-orange-500 text-white" : "border border-gray-500"
								}`}
								onClick={() => setActiveTab(tabKey)}
							>
								{t(`${tabs[tabKey].title}`)}
							</button>
						))}
				</div>
				<hr className="my-2" />
				{tabs && activeTab && (
					<div key={activeTab} className="mb-4">
						<h3 className="text-md font-medium mb-2">{t(`${tabs[activeTab].title}`)}</h3>
						{tabs[activeTab].text && renderText({ text: tabs[activeTab].text })}
						{tabs[activeTab].steps && renderSteps({ steps: tabs[activeTab].steps })}
					</div>
				)}
			</div>
		);
	};

	return (
		<div className={`fixed inset-0 bg-gray-800/70 flex ${isMobile ? "items-end" : "items-center"} justify-center z-50`}>
			<div className="bg-white rounded-lg shadow-lg p-4 max-w-6/10 w-full">
				<div className="flex justify-between items-center mb-4">
					<h2 className="text-lg font-semibold">{t(`titles.${page}`)}</h2>
					<button onClick={onClose} className="text-gray-500 hover:text-gray-700">
						<X size={16} />
					</button>
				</div>
				<div className="space-y-4">
					<div>{currentPageData.text && renderText({ text: currentPageData.text })}</div>
					<div>{currentPageData.tabs && renderTabs({ tabs: currentPageData.tabs })}</div>
					<div>{currentPageData.steps && renderSteps({ steps: currentPageData.steps })}</div>
				</div>
			</div>
		</div>
	);
}

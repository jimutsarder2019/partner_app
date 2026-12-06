"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import { MonthPicker } from "@mantine/dates";
import languageStore from "@/lib/stores/lib/use-language-store";
import "dayjs/locale/ar";
import "dayjs/locale/es";
import "dayjs/locale/fr";
import "dayjs/locale/it";
import "dayjs/locale/ja";
import "dayjs/locale/pt";
import "dayjs/locale/tr";
import "dayjs/locale/vi";
import "dayjs/locale/zh";
import { useTranslations } from "next-intl";

interface MonthYearPickerProps {
	value?: string;
	onChange?: (value: string) => void;
	placeholder?: string;
}

export function MonthYearPicker({ value, onChange, placeholder = "Select month" }: MonthYearPickerProps) {
	const [isOpen, setIsOpen] = useState(false);
	const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
	const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
	const { language } = languageStore.getState();
	const t = useTranslations("generic");

	const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

	const displayValue = selectedMonth !== null ? `${t(months[selectedMonth])} ${selectedYear}` : value || placeholder;

	return (
		<div className="relative">
			<button
				type="button"
				onClick={() => setIsOpen(!isOpen)}
				className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-left flex items-center justify-between hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
			>
				<span className="text-gray-700">{displayValue}</span>
				<Calendar className="w-4 h-4 text-gray-400" />
			</button>
			{isOpen && (
				<div className="absolute z-10 mt-2 bg-white border border-gray-300 rounded-md shadow-lg p-4">
					<MonthPicker
						value={selectedMonth !== null ? new Date(selectedYear, selectedMonth) : null}
						onChange={(date) => {
							if (date) {
								const parsedDate = typeof date === "string" ? new Date(date) : date;
								setSelectedYear(parsedDate.getFullYear());
								setSelectedMonth(parsedDate.getMonth());
								setIsOpen(false);
								onChange &&
									onChange(`${parsedDate.getFullYear()}-${String(parsedDate.getMonth() + 1).padStart(2, "0")}`);
							}
						}}
						locale={language}
					/>
				</div>
			)}
		</div>
	);
}

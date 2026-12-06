"use client";

import type React from "react";
import { useEffect, useState } from "react";
import classes from "../../app/dashboard/dashboard.module.css";
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Calendar } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslations } from "next-intl";
import { enUS, es, fr, it, ja, pt, tr, vi, ar, zhCN } from "date-fns/locale";
import languageStore from "@/lib/stores/lib/use-language-store";

const dateRanges = [
	{ label: "last_7_days", value: 7 },
	{ label: "last_30_days", value: 30 },
];

interface DateSelectorProps {
	setDateRange: (value: string) => void;
}

export function DateSelector({ setDateRange }: DateSelectorProps) {
	const isMobile = useIsMobile();
	const [activeRange, setActiveRange] = useState(7);
	const [currentDate, setCurrentDate] = useState<Date>(new Date());
	const [startDate, setStartDate] = useState<Date | null>(null);
	const [endDate, setEndDate] = useState<Date | null>(null);
	const [selectedLocale, setSelectedLocale] = useState<string>("en");
	const t = useTranslations("dashboard");
	const { language } = languageStore.getState();

	useEffect(() => {
		const fetchLocale = async () => {
			switch (language) {
				case "en":
					registerLocale("en", enUS);
					break;
				case "es":
					registerLocale("es", es);
					break;
				case "fr":
					registerLocale("fr", fr);
					break;
				case "it":
					registerLocale("it", it);
					break;
				case "ja":
					registerLocale("ja", ja);
					break;
				case "pt":
					registerLocale("pt", pt);
					break;
				case "tr":
					registerLocale("tr", tr);
					break;
				case "vi":
					registerLocale("vi", vi);
					break;
				case "ar":
					registerLocale("ar", ar);
					break;
				case "zh":
					registerLocale("zh", zhCN);
					break;
				default:
					registerLocale("en", enUS);
			}
			setSelectedLocale(language);
		};

		fetchLocale();
	}, [language]);

	const handleDateChange = (update: [Date | null, Date | null]) => {
		setStartDate(update[0]);
		setEndDate(update[1]);
		if (update[0] && update[1]) {
			setDateRange?.(`${dateFormat(update[0])} ${dateFormat(update[1])}`);
		}
	};

	const handleDateClick = (dates: number) => {
		const pastDate: Date = new Date(currentDate);
		pastDate.setDate(currentDate.getDate() - dates);
		setActiveRange(dates);
		setDateRange?.(`${dateFormat(pastDate)} ${dateFormat(currentDate)}`);
		setStartDate(`${dateFormat(pastDate)}` as any);
		setEndDate(`${dateFormat(currentDate)}` as any);
	};

	const dateFormat = (date: Date) => {
		const getMonth = date.getMonth() + 1;
		const _month = getMonth < 10 ? `0${getMonth}` : getMonth;
		const _day = date.getDate() < 10 ? `0${date.getDate()}` : date.getDate();
		return `${date.getFullYear()}-${_month}-${_day}`;
	};

	return (
		<>
			<style>
				{`
          .lucide-calendar{
            width: 24px;
            height: 24px;
            top:21%;
            left:21%;
            position: absolute;
          }
        `}
			</style>
			<div className={`${isMobile ? `flex-1` : `flex`} items-center gap-2`}>
				<div className={isMobile ? `mb-4 grid grid-cols-2` : ``}>
					{dateRanges.map((range, index) => (
						<button
							key={range.value}
							className={`${index === 0 ? `mr-1` : `ml-1`} px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
								activeRange === range.value ? `${classes.orangeBorderBtn}` : `${classes.whiteBtn}`
							}`}
							onClick={() => handleDateClick(range.value)}
						>
							{t(range.label)}
						</button>
					))}
				</div>

				<div
					style={{
						width: isMobile ? `100%` : `282px`,
						height: `40px`,
						border: `1px solid #DDDDDD`,
					}}
					className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-sm text-gray-600 calendar-wrapper-custom"
				>
					<div className={classes.calendarParent}>
						<Calendar />
					</div>
					<DatePicker
						placeholderText="YYYY-MM-dd - YYYY-MM-dd"
						selected={startDate}
						onChange={handleDateChange}
						startDate={startDate}
						endDate={endDate}
						dateFormat="YYYY-MM-dd"
						selectsRange={true}
						locale={selectedLocale as any}
					/>
				</div>
			</div>
		</>
	);
}

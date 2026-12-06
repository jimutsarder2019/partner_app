"use client";

import { Account } from "@/lib/types/account";
import { useTranslations } from "next-intl";

export function AccountsTable({ tiers }: { tiers: Account["commission_structure_tiers"] }) {
	const t = useTranslations("accounts");

	return (
		<div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg mt-6">
			<div className="">
				<div className="overflow-x-auto">
					<table className="w-full rounded-lg">
						<thead className="bg-gray-200 dark:bg-gray-700 rounded-t-lg">
							<tr className="border border-gray-200 dark:border-gray-700">
								<th
									className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600"
									style={{ fontSize: 14 }}
								>
									{t("start")}
								</th>
								<th
									className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600"
									style={{ fontSize: 14 }}
								>
									{t("end")}
								</th>
								<th
									className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600"
									style={{ fontSize: 14 }}
								>
									{t("percent")}
								</th>
							</tr>
						</thead>
						<tbody>
							{tiers.map((row, index) => (
								<tr key={index} className="">
									<td className="py-3 px-4 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 last:border-b-0" style={{ fontSize: 14 }}>
										{row.start}
									</td>
									<td className="py-3 px-4 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 last:border-b-0" style={{ fontSize: 14 }}>
										{row.end}
									</td>
									<td className="py-3 px-4 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 last:border-b-0" style={{ fontSize: 14 }}>
										{row.percent}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}

import { callApi } from "@/lib/callApi";
import pageStore from "@/lib/stores/lib/use-page-store";
import { RideListType } from "@/lib/types/ride-filters";
import { apis } from "@/shared/urls";
import { Notifications } from "@mantine/notifications";
import { useTranslations } from "next-intl";
import languageStore from "@/lib/stores/lib/use-language-store";
import { useState } from "react";
import { LuChevronDown, LuChevronUp } from "react-icons/lu";
import generatePDF, { Margin, Resolution } from "react-to-pdf";

interface ApiError {
	errMsg: string;
}

type FromInfo = {
	companyName: string;
	address: string;
	email: string;
};

const HOPPA_LOGO_URL = "https://cms.hoppa.com/uploads/hoppa_logo_no_strapline_2_1_94dc1f946c.svg?v=1776252521835";
const HOPPA_FROM: FromInfo = {
	companyName: "Hoppa Group, Ltd",
	address: "2nd Floor Steward House, Commercial Way, Woking, Surrey, GU21 6ET",
	email: "creditcontrol@hoppa.com",
};
const ELIFE_LOGO_URL =
	process.env.NEXT_PUBLIC_LOGO_URL || "https://elifetransfer.s3.us-east-2.amazonaws.com/art/icon/consumer_pc/logo.png";
const ELIFE_FROM: FromInfo = {
	companyName: "Elife Tech Inc.",
	address: "533 Airport Blvd, STE 355, Burlingame, CA 94010",
	email: "invoice@elifelimo.com",
};
const INVOICE_ACCENT_COLOR = "#4A89DC";
const INVOICE_STRIPE_COLORS = ["#1F8FE0", "#4FB04F", "#F4C20D", "#E63B7A", "#A9E5B0", "#0A4A88"];

type Brand = "hoppa" | "elife";
type Orientation = "portrait" | "landscape";

const handleServerInvoice = async (ride: RideListType, method: string) => {
	const { stage } = pageStore.getState();
	const rideId = ride.ride_id;
	const type = method === "personal" ? "personal" : "company";
	const { language } = languageStore.getState();
	const partnerType: keyof typeof invoicePartnerId =
		ride.b2bpartner_type === 141032904
			? "agency"
			: ride.b2bpartner_type === 141032907
				? "corporate"
				: ride.b2bpartner_type === 141032906
					? "affiliate"
					: "partner";

	const invoicePartnerId = {
		agency: { eng: 33, zho: 2661 },
		corporate: { eng: 100, zho: 2662 },
		affiliate: { eng: 36, zho: 36 },
		partner: { eng: 33, zho: 2661 },
	};

	try {
		const invoice = await callApi(
			{
				ride_id: rideId,
				partner_id: invoicePartnerId[partnerType][language === "zh" ? "zho" : "eng"],
				invoice_type: type,
			},
			false,
			apis[stage].invoiceApi + "?ses=" + localStorage.getItem("ses"),
			"POST",
		);
		if (invoice) {
			window.location.href = invoice.invoice_url;
		}
	} catch (error) {
		const apiError = error as ApiError;
		Notifications.show({
			title: "Error",
			message: apiError?.errMsg || "An unexpected error occurred",
			color: "red",
		});
	}
};

function currencySymbol(code: string): string {
	switch (code.toUpperCase()) {
		case "USD":
			return "$";
		case "EUR":
			return "€";
		case "GBP":
			return "£";
		case "JPY":
			return "¥";
		case "CNY":
		case "RMB":
			return "¥";
		case "AUD":
			return "A$";
		case "CAD":
			return "C$";
		default:
			return code ? `${code} ` : "";
	}
}

function formatDateSlash(d: Date): string {
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, "0");
	const day = String(d.getDate()).padStart(2, "0");
	return `${y}/${m}/${day}`;
}

function buildInvoiceNumber(): string {
	const d = new Date();
	const y = d.getFullYear();
	const m = String(d.getMonth() + 1).padStart(2, "0");
	const day = String(d.getDate()).padStart(2, "0");
	const hh = String(d.getHours()).padStart(2, "0");
	const mm = String(d.getMinutes()).padStart(2, "0");
	const ss = String(d.getSeconds()).padStart(2, "0");
	return `${y}${m}${day}${hh}${mm}${ss}`;
}

async function fetchInvoiceBilledTo(ride: RideListType) {
	const [extraRes, customerRes] = await Promise.all([
		callApi({ sql: 134679880, version: "1.2", ride_id: ride.ride_id }).catch(() => null),
		ride.customer_id ? callApi({ sql: 134678914, version: "1.0", customer_id: ride.customer_id }).catch(() => null) : null,
	]);
	const extra = extraRes?.results?.[0] || null;
	const customer = customerRes || null;
	const phone = customer?.cell_phone?.map?.((p: { number: string }) => p.number).join(", ") || extra?.cell_number || "";
	const email = customer?.email || "";
	return { phone, email };
}

function buildInvoiceContainer(
	ride: RideListType,
	method: "personal" | "company",
	billedTo: { phone: string; email: string },
	brand: Brand,
	orientation: Orientation,
): HTMLElement {
	const primary = INVOICE_ACCENT_COLOR;
	const fromInfo = brand === "hoppa" ? HOPPA_FROM : ELIFE_FROM;
	const logoUrl = brand === "hoppa" ? HOPPA_LOGO_URL : ELIFE_LOGO_URL;
	const invoiceNumber = buildInvoiceNumber();
	const issueDate = formatDateSlash(new Date());
	const serviceDay = ride.ride_from_time_str ? formatDateSlash(new Date(ride.ride_from_time_str)) : "";
	const dispatch = ride.dispatches?.[0];
	const amount = Number(dispatch?.amount ?? ride.amount ?? 0);
	const currency = dispatch?.currency || ride.currency || "";
	const symbol = currencySymbol(currency);
	const formattedAmount = `${symbol}${amount.toFixed(2)}`;
	const formattedZero = `${symbol}0.00`;
	const city = ride.country || "";

	const container = document.createElement("div");
	const isLandscape = orientation === "landscape";
	container.style.width = isLandscape ? "1123px" : "794px";
	if (!isLandscape) container.style.minHeight = "1123px";
	container.style.boxSizing = "border-box";
	container.style.padding = isLandscape ? "30px 50px" : "60px 50px";
	container.style.fontFamily = "Arial, sans-serif";
	container.style.color = "#000";
	container.style.fontSize = "14px";
	container.style.backgroundColor = "#fff";

	const top = document.createElement("div");
	top.style.display = "flex";
	top.style.justifyContent = "space-between";
	top.style.alignItems = "flex-start";
	top.style.marginBottom = "10px";

	const logo = document.createElement("img");
	logo.src = logoUrl;
	logo.style.maxWidth = "180px";
	logo.style.maxHeight = "70px";
	logo.style.objectFit = "contain";
	top.appendChild(logo);

	const stripe = document.createElement("div");
	stripe.style.display = "flex";
	stripe.style.gap = "0";
	stripe.style.marginTop = "10px";
	INVOICE_STRIPE_COLORS.forEach((c) => {
		const seg = document.createElement("div");
		seg.style.width = "36px";
		seg.style.height = "16px";
		seg.style.backgroundColor = c;
		stripe.appendChild(seg);
	});
	top.appendChild(stripe);
	container.appendChild(top);

	const title = document.createElement("div");
	title.textContent = "INVOICE";
	title.style.fontSize = isLandscape ? "36px" : "48px";
	title.style.fontWeight = "400";
	title.style.color = primary;
	title.style.marginBottom = isLandscape ? "14px" : "30px";
	container.appendChild(title);

	const metaRow = document.createElement("div");
	metaRow.style.display = "flex";
	metaRow.style.marginBottom = isLandscape ? "14px" : "30px";
	metaRow.innerHTML = `
		<div style="flex:1;">
			<div style="color:#9aa0a6;font-weight:700;letter-spacing:1px;font-size:12px;margin-bottom:6px;">INVOICE NUMBER</div>
			<div>${invoiceNumber}</div>
		</div>
		<div style="flex:1;">
			<div style="color:#9aa0a6;font-weight:700;letter-spacing:1px;font-size:12px;margin-bottom:6px;">DATE OF ISSUE</div>
			<div>${issueDate}</div>
		</div>
	`;
	container.appendChild(metaRow);

	const billedToInner =
		method === "company"
			? `
			<div style="margin-bottom:10px;">${ride.type_name || ""}</div>
			${ride.type_address ? `<div style="margin-bottom:10px;">Address: ${ride.type_address}</div>` : ""}
			${ride.tax_number ? `<div>Tax ID: ${ride.tax_number}</div>` : ""}
		`
			: `
			<div style="margin-bottom:10px;">${ride.passenger_name || ""}</div>
			${billedTo.email ? `<div style="margin-bottom:10px;">Email: ${billedTo.email}</div>` : ""}
			${billedTo.phone ? `<div>Phone: ${billedTo.phone}</div>` : ""}
		`;

	const partyRow = document.createElement("div");
	partyRow.style.display = "flex";
	partyRow.style.marginBottom = isLandscape ? "18px" : "40px";
	partyRow.innerHTML = `
		<div style="flex:1;">
			<div style="color:#9aa0a6;font-weight:700;letter-spacing:1px;font-size:12px;margin-bottom:10px;">BILLED TO:</div>
			${billedToInner}
		</div>
		<div style="flex:1;">
			<div style="color:#9aa0a6;font-weight:700;letter-spacing:1px;font-size:12px;margin-bottom:10px;">FROM:</div>
			<div style="margin-bottom:10px;">${fromInfo.companyName}</div>
			<div style="margin-bottom:10px;">Address: ${fromInfo.address}</div>
			<div>Email: ${fromInfo.email}</div>
		</div>
	`;
	container.appendChild(partyRow);

	const table = document.createElement("table");
	table.style.width = "100%";
	table.style.borderCollapse = "collapse";
	table.style.marginBottom = isLandscape ? "10px" : "20px";
	const thPad = isLandscape ? "6px 0" : "10px 0";
	const tdPad = isLandscape ? "8px 0" : "14px 0";
	table.innerHTML = `
		<thead>
			<tr style="border-bottom:1px solid #333;">
				<th style="text-align:left;padding:${thPad};color:#9aa0a6;font-weight:700;letter-spacing:1px;font-size:12px;">DESCRIPTION</th>
				<th style="text-align:left;padding:${thPad};color:#9aa0a6;font-weight:700;letter-spacing:1px;font-size:12px;">RIDE ID</th>
				<th style="text-align:left;padding:${thPad};color:#9aa0a6;font-weight:700;letter-spacing:1px;font-size:12px;">CITY</th>
				<th style="text-align:left;padding:${thPad};color:#9aa0a6;font-weight:700;letter-spacing:1px;font-size:12px;">SERVICE DAY</th>
				<th style="text-align:right;padding:${thPad};color:#9aa0a6;font-weight:700;letter-spacing:1px;font-size:12px;">AMOUNT</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td style="padding:${tdPad};">Ride Service</td>
				<td style="padding:${tdPad};">${ride.ride_id}</td>
				<td style="padding:${tdPad};">${city}</td>
				<td style="padding:${tdPad};">${serviceDay}</td>
				<td style="padding:${tdPad};text-align:right;">${amount.toFixed(2)}</td>
			</tr>
		</tbody>
	`;
	container.appendChild(table);

	const divider = document.createElement("div");
	divider.style.height = "1px";
	divider.style.backgroundColor = "#333";
	divider.style.marginTop = isLandscape ? "18px" : "80px";
	divider.style.marginBottom = isLandscape ? "10px" : "20px";
	container.appendChild(divider);

	const totals = document.createElement("div");
	totals.style.display = "flex";
	totals.style.justifyContent = "space-between";
	const totalFontSize = isLandscape ? "26px" : "36px";
	const totalLabelMargin = isLandscape ? "4px" : "10px";
	totals.innerHTML = `
		<div>
			<div style="color:#9aa0a6;font-weight:700;letter-spacing:1px;font-size:12px;margin-bottom:${totalLabelMargin};">INVOICE TOTAL</div>
			<div style="color:${primary};font-size:${totalFontSize};font-weight:400;">${formattedAmount}</div>
		</div>
		<div style="text-align:right;min-width:220px;">
			<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="font-weight:700;">SUBTOTAL</span><span>${formattedAmount}</span></div>
			<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="font-weight:700;">DISCOUNT</span><span>${formattedZero}</span></div>
			<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="font-weight:700;">(TAX RATE)</span><span>0%</span></div>
			<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span style="font-weight:700;">TAX</span><span>${formattedZero}</span></div>
			<div style="display:flex;justify-content:space-between;"><span style="font-weight:700;">TOTAL</span><span>${formattedAmount}</span></div>
		</div>
	`;
	container.appendChild(totals);

	return container;
}

function useInvoiceDownload(ride: RideListType) {
	const renderClientInvoice = async (method: "personal" | "company", brand: Brand) => {
		const orientation: Orientation = method === "company" ? "landscape" : "portrait";
		const billedTo = method === "personal" ? await fetchInvoiceBilledTo(ride) : { phone: "", email: "" };
		const container = buildInvoiceContainer(ride, method, billedTo, brand, orientation);
		document.body.appendChild(container);
		try {
			await generatePDF(() => container, {
				filename: `ride-${ride.ride_id}-invoice.pdf`,
				method: "save",
				resolution: Resolution.LOW,
				page: { margin: Margin.MEDIUM, format: "A4", orientation },
				canvas: { mimeType: "image/png", qualityRatio: 1 },
			});
		} finally {
			document.body.removeChild(container);
		}
	};

	const downloadInvoice = async (method: "personal" | "company") => {
		try {
			if (ride.subsidiary_id === 6) {
				await renderClientInvoice(method, "hoppa");
			} else if (method === "company") {
				await renderClientInvoice(method, "elife");
			} else {
				await handleServerInvoice(ride, method);
			}
		} catch (error) {
			const apiError = error as ApiError;
			Notifications.show({
				title: "Error",
				message: apiError?.errMsg || "An unexpected error occurred",
				color: "red",
			});
		}
	};

	return { downloadInvoice };
}

export const InvoiceButton = ({ ride }: { ride: RideListType; filters?: any }) => {
	const t = useTranslations("rides");
	const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
	const { downloadInvoice } = useInvoiceDownload(ride);

	return (
		<div className="relative">
			{isInvoiceOpen && (
				<ul className="text-sm text-gray-900 bg-white border border-gray-300 rounded-md p-2 mb-2 z-50 absolute bottom-9 right-0 w-full">
					<li>
						<button
							onClick={() => {
								downloadInvoice("personal");
								setIsInvoiceOpen(false);
							}}
							className="text-left w-full hover:bg-gray-100"
						>
							{t("personal")}
						</button>
					</li>
					<li>
						<button
							onClick={() => {
								downloadInvoice("company");
								setIsInvoiceOpen(false);
							}}
							className="text-left w-full hover:bg-gray-100"
						>
							{t("company")}
						</button>
					</li>
				</ul>
			)}
			<button
				onClick={() => setIsInvoiceOpen(!isInvoiceOpen)}
				className="m-1 px-3 py-1.5 bg-orange-500 text-white rounded text-sm hover:bg-orange-600 transition-colors relative"
			>
				{t("invoice")}
				<span className="ml-1">
					{isInvoiceOpen ? <LuChevronUp className="inline-block" /> : <LuChevronDown className="inline-block" />}
				</span>
			</button>
		</div>
	);
};

export const MobileInvoiceButton = ({ ride }: { ride: RideListType; filters?: any }) => {
	const t = useTranslations("rides");
	const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
	const { downloadInvoice } = useInvoiceDownload(ride);

	return (
		<div className="">
			<button
				onClick={() => setIsInvoiceOpen(!isInvoiceOpen)}
				className={`w-full m-1 px-3 text-sm ${isInvoiceOpen ? "text-orange-500" : "text-gray-900"} transition-colors`}
			>
				{t("invoice")}
				<span className="ml-1">
					{isInvoiceOpen ? <LuChevronUp className="inline-block" /> : <LuChevronDown className="inline-block" />}
				</span>
			</button>
			{isInvoiceOpen && (
				<ul className="text-sm text-gray-900 bg-gray-100 p-2 w-full flex flex-col space-y-4 items-center">
					<li>
						<button
							onClick={() => {
								downloadInvoice("personal");
								setIsInvoiceOpen(false);
							}}
							className="text-left w-full hover:bg-gray-100"
						>
							{t("personal")}
						</button>
					</li>
					<li>
						<button
							onClick={() => {
								downloadInvoice("company");
								setIsInvoiceOpen(false);
							}}
							className="text-left w-full hover:bg-gray-100"
						>
							{t("company")}
						</button>
					</li>
				</ul>
			)}
		</div>
	);
};

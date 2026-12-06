type MantineColorTuple = [string, string, string, string, string, string, string, string, string, string];

export type BrandConfig = {
	brandName: string;
	pageTitle: string;
	faviconUrl: string;
	copyright: string;
	logoUrl: string;
	primaryColor: string;
	secondaryColor: string;
	mantineColors: MantineColorTuple;
	crispWebsiteId?: string;
	developerPortalUrl?: string;
};

export const BRANDS: Record<string, BrandConfig> = {
	default: {
		brandName: "Elife",
		pageTitle: "Elife Partner App",
		faviconUrl: "/favicon.png",
		copyright: "Copyright(c) 2025 Elife Inc.",
		logoUrl: process.env.NEXT_PUBLIC_LOGO_URL ?? "",
		primaryColor: "#FE7A1F",
		secondaryColor: "#FFF2E8",
		crispWebsiteId: "c4841845-054c-43c6-9296-b72158852336",
		developerPortalUrl: process.env.NEXT_PUBLIC_DEVELOPERS_URL ?? "",
		mantineColors: [
			"#fff4e6",
			"#ffe8cc",
			"#ffd09c",
			"#ffb366",
			"#ff8c1a",
			"#ff8000",
			"#FE7A1F",
			"#e66f00",
			"#cc6200",
			"#b35600",
		],
	},
	"business.hoppa.com": {
		brandName: "Hoppa",
		pageTitle: "Hoppa Business Portal",
		faviconUrl: "https://www.hoppa.com/favicon.ico",
		copyright: "Copyright(c) 2025 Hoppa Ltd",
		logoUrl: "https://cms.hoppa.com/uploads/hoppa_logo_no_strapline_2_1_94dc1f946c.svg?v=1776252521835",
		primaryColor: "#539A5B",
		secondaryColor: "#E8FFEA",
		crispWebsiteId: "d926cc79-f852-48ee-a3ed-0dca8ef3f0fd",
		developerPortalUrl: process.env.NEXT_PUBLIC_HOPPA_DEVELOPERS_URL ?? "",
		mantineColors: [
			"#E8FFEA",
			"#d0f5d4",
			"#a8eab0",
			"#7dd889",
			"#5fc469",
			"#539A5B",
			"#478a4f",
			"#3a7241",
			"#2c5932",
			"#1e3e23",
		],
	},
	localhost: {
		brandName: "Hoppa",
		pageTitle: "Hoppa Business Portal",
		faviconUrl: "https://www.hoppa.com/favicon.ico",
		copyright: "Copyright(c) 2025 Hoppa Ltd",
		logoUrl: "https://cms.hoppa.com/uploads/hoppa_logo_no_strapline_2_1_94dc1f946c.svg?v=1776252521835",
		primaryColor: "#539A5B",
		secondaryColor: "#E8FFEA",
		crispWebsiteId: "d926cc79-f852-48ee-a3ed-0dca8ef3f0fd",
		developerPortalUrl: process.env.NEXT_PUBLIC_HOPPA_DEVELOPERS_URL ?? "",
		mantineColors: [
			"#E8FFEA",
			"#d0f5d4",
			"#a8eab0",
			"#7dd889",
			"#5fc469",
			"#539A5B",
			"#478a4f",
			"#3a7241",
			"#2c5932",
			"#1e3e23",
		],
	},
	localhost2: {
		brandName: "Elife",
		pageTitle: "Elife Partner App",
		faviconUrl: "/favicon.png",
		copyright: "Copyright(c) 2025 Elife Inc.",
		logoUrl: process.env.NEXT_PUBLIC_LOGO_URL ?? "",
		primaryColor: "#FE7A1F",
		secondaryColor: "#FFF2E8",
		crispWebsiteId: "c4841845-054c-43c6-9296-b72158852336",
		developerPortalUrl: process.env.NEXT_PUBLIC_DEVELOPERS_URL ?? "",
		mantineColors: [
			"#fff4e6",
			"#ffe8cc",
			"#ffd09c",
			"#ffb366",
			"#ff8c1a",
			"#ff8000",
			"#FE7A1F",
			"#e66f00",
			"#cc6200",
			"#b35600",
		],
	},
};

export function getBrandForHost(host: string | null | undefined): BrandConfig {
	if (!host) return BRANDS.default;
	const hostname = host.split(":")[0].toLowerCase();
	return BRANDS[hostname] ?? BRANDS.default;
}

export function getBrandCssVarsCss(config: BrandConfig): string {
	const [c0, c1, c2, c3, c4, c5, c6, c7, c8, c9] = config.mantineColors;
	const entries: Record<string, string> = {
		"--mantine-color-orange-0": c0,
		"--mantine-color-orange-1": c1,
		"--mantine-color-orange-2": c2,
		"--mantine-color-orange-3": c3,
		"--mantine-color-orange-4": c4,
		"--mantine-color-orange-5": c5,
		"--mantine-color-orange-6": c6,
		"--mantine-color-orange-7": c7,
		"--mantine-color-orange-8": c8,
		"--mantine-color-orange-9": c9,
		"--mantine-color-orange-filled": c6,
		"--mantine-color-orange-filled-hover": c7,
		"--mantine-color-orange-light": `color-mix(in srgb, ${c5} 10%, transparent)`,
		"--mantine-color-orange-light-hover": `color-mix(in srgb, ${c5} 15%, transparent)`,
		"--mantine-color-orange-light-color": c6,
		"--mantine-color-orange-outline": c6,
		"--mantine-color-orange-outline-hover": `color-mix(in srgb, ${c5} 8%, transparent)`,
		"--color-orange-50": c0,
		"--color-orange-100": c1,
		"--color-orange-200": c2,
		"--color-orange-300": c3,
		"--color-orange-400": c4,
		"--color-orange-500": c5,
		"--color-orange-600": c6,
		"--color-orange-700": c7,
		"--color-orange-800": c8,
		"--color-orange-900": c9,
		"--color-orange-950": c9,
		"--brand-primary": config.primaryColor,
		"--brand-primary-hover": c7,
		"--brand-secondary": config.secondaryColor,
	};
	const body = Object.entries(entries)
		.map(([k, v]) => `${k}:${v};`)
		.join("");
	return `:root{${body}}`;
}

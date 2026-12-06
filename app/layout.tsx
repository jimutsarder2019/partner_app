import type React from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { Montserrat } from "next/font/google";
import { MantineProvider, ColorSchemeScript } from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import { AuthProvider } from "../contexts/AuthContext";
import { ThemeProvider } from "../contexts/ThemeContext";
import { UserGuideProvider } from "@/contexts/UserGuideContext";
import "./globals.css";
import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";
import { NextIntlClientProvider } from "next-intl";
import CrispChat from "@/components/CrispChat";
import { BrandingProvider } from "@/contexts/BrandingContext";
import { getBrandCssVarsCss, getBrandForHost } from "@/lib/branding";

export async function generateMetadata(): Promise<Metadata> {
	const host = (await headers()).get("host");
	const brand = getBrandForHost(host);
	return {
		title: brand.pageTitle,
		description: "Transportation agency management platform",
		icons: { icon: brand.faviconUrl },
	};
}

const montserrat = Montserrat({
	weight: ["400", "500", "700"],
	subsets: ["latin"],
});

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const host = (await headers()).get("host");
	const brand = getBrandForHost(host);
	const brandCss = getBrandCssVarsCss(brand);

	return (
		<html lang="en" className={montserrat.className} data-mantine-color-scheme="light">
			<head>
				<ColorSchemeScript />
				<style dangerouslySetInnerHTML={{ __html: brandCss }} />
			</head>
			<body className="" suppressHydrationWarning>
				<MantineProvider
					theme={{
						primaryColor: "orange",
						fontFamily: "var(--font-geist-sans)",
						fontFamilyMonospace: "var(--font-geist-mono)",
						colors: { orange: brand.mantineColors },
					}}
				>
					<ModalsProvider>
						<ThemeProvider>
							<NextIntlClientProvider>
								<AuthProvider>
									<BrandingProvider initialBrand={brand}>
										<Notifications />
										<UserGuideProvider>{children}</UserGuideProvider>
										<CrispChat />
									</BrandingProvider>
								</AuthProvider>
							</NextIntlClientProvider>
						</ThemeProvider>
					</ModalsProvider>
				</MantineProvider>
			</body>
		</html>
	);
}

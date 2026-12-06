"use client";

import { createContext, useContext, type ReactNode } from "react";
import { BRANDS, type BrandConfig } from "@/lib/branding";

export type { BrandConfig } from "@/lib/branding";

const BrandingContext = createContext<BrandConfig>(BRANDS.default);

export function BrandingProvider({ initialBrand, children }: { initialBrand: BrandConfig; children: ReactNode }) {
	return <BrandingContext.Provider value={initialBrand}>{children}</BrandingContext.Provider>;
}

export function useBranding() {
	return useContext(BrandingContext);
}

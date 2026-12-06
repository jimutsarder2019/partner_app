"use client";

import { useEffect } from "react";
import { useBranding } from "@/contexts/BrandingContext";

export default function CrispChat() {
	const { crispWebsiteId } = useBranding();

	useEffect(() => {
		if (!crispWebsiteId) return;

		(window as any).$crisp = [];
		(window as any).CRISP_WEBSITE_ID = crispWebsiteId;

		const existing = document.querySelector('script[src="https://client.crisp.chat/l.js"]');
		if (existing) return;

		const script = document.createElement("script");
		script.src = "https://client.crisp.chat/l.js";
		script.async = true;
		document.head.appendChild(script);
	}, [crispWebsiteId]);

	return null;
}

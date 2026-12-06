"use client";

import Loading from "@/shared/components/loading";
import { useIsMobile } from "@/hooks/use-mobile";

interface LoadingModalProps {
	isOpen: boolean;
}

export function LoadingModal({ isOpen }: LoadingModalProps) {
	const isMobile = useIsMobile();
	if (!isOpen) return null;

	return (
		<div
			className={`w-full fixed inset-0 bg-gray-800/70 flex ${
				isMobile ? "items-end" : "items-center"
			} justify-center z-50`}
		>
			{
				<Loading />
			}
		</div>
	);
}

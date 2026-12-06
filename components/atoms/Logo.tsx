"use client";

import Link from "next/link";
import type React from "react";
import { useBranding } from "@/contexts/BrandingContext";

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = "" }) => {
  const { logoUrl } = useBranding();

  return (
    <Link
      href="javascript:void(0)"
      className={`text-2xl font-bold text-orange-500 hover:text-orange-600 transition-colors ${className}`}
      data-logo="true"
    >
      <div data-logo="true">
        <img src={logoUrl} alt="Logo" data-logo="true" />
      </div>
    </Link>
  );
};

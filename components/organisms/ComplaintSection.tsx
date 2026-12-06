import type React from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

interface ComplaintSectionProps {
  count: number;
  rate: number;
}

export function ComplaintSection({ count, rate }: ComplaintSectionProps) {
  const router = useRouter();
  const t = useTranslations("dashboard");
  const isMobile = useIsMobile();

  const ridesPageTrigger = () => {
    let dashboard_filter: any = JSON.parse(
      localStorage.getItem("dashboard_filter") ?? ""
    );
    dashboard_filter.complaint = true;
    localStorage.setItem("dashboard_filter", JSON.stringify(dashboard_filter));
    router.push("/rides");
  };

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
      <h3 className="text-xl font-semibold text-gray-900 mb-6">
        {t("complaint")}
      </h3>

      <div
        className={`grid grid-cols-${
          isMobile ? `2` : `1`
        } md:grid-cols-2 gap-6`}
      >
        <div
          onClick={() => ridesPageTrigger()}
          style={{ borderRight: `1px solid #CCCCCC` }}
        >
          <div className="text-md text-gray-600 mb-2">
            {t("complaint_trips")}
          </div>
          <div className="text-2xl font-bold text-red-500">{count}</div>
        </div>

        <div>
          <div className="text-md text-gray-600 mb-2">
            {t("complaint_rate")}
          </div>
          <div className="text-2xl font-bold text-red-500">{rate}%</div>
        </div>
      </div>
    </div>
  );
}

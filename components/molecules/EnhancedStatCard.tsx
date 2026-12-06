"use client";

import type React from "react";
import classes from "../../app/dashboard/dashboard.module.css";
import { useIsMobile } from "@/hooks/use-mobile";
import { CardTitle } from "../ui/card";
import { useRouter } from "next/navigation";
import { types } from "node:util";

interface EnhancedStatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  change?: string;
  type?: string | undefined;
  badge?: string;
  trend?: "up" | "down" | "neutral";
  chartData?: Array<{ value: number }>;
}

export const EnhancedStatCard: React.FC<EnhancedStatCardProps> = ({
  title,
  value,
  icon,
  change,
  type,
  badge,
  trend = "neutral",
  chartData,
}) => {
  const isMobile = useIsMobile();
  const router = useRouter();

  const getTrendColor = () => {
    switch (trend) {
      case "up":
        return "#22c55e";
      case "down":
        return "#ef4444";
      default:
        return "#6b7280";
    }
  };

  const ridesPageTrigger = (type: string = "", value: number = 0) => {
    if (value > 0) {
      let dashboard_filter: any = JSON.parse(
        localStorage.getItem("dashboard_filter") ?? ""
      );
      dashboard_filter.status = type;
      localStorage.setItem(
        "dashboard_filter",
        JSON.stringify(dashboard_filter)
      );
      router.push("/rides");
    }
  };

  return (
    <div
      onClick={() => ridesPageTrigger(type, Number(value))}
      style={{
        height: isMobile ? `130px` : `auto`,
        position: `relative`,
        cursor: `pointer`,
      }}
      className={`bg-white rounded-lg ${
        isMobile ? `p-2` : `p-3`
      } shadow-sm border border-gray-100`}
    >
      <div
        className={`${
          !isMobile ? `flex` : classes.badgeTitleHeight
        } items-center justify-between mb-4`}
      >
        <span
          className={isMobile ? classes.cardTitleMobile : classes.CardTitle}
        >
          {title}
        </span>
        {badge && icon && (
          <div
            className={`${classes.payBadge} ${
              isMobile ? classes.payBadgeMobile : ``
            }`}
          >
            {badge}
          </div>
        )}
      </div>

      <div
        className={isMobile ? `grid` : `flex`}
        style={{ bottom: `-10px`, position: `relative` }}
      >
        <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
        <div
          className={`flex ${isMobile ? `mt-4` : ``}`}
          style={{
            position: isMobile ? `relative` : `absolute`,
            right: `0`,
            bottom: `15px`,
          }}
        >
          {change && icon && (
            <div className="w-5 h-5 mr-2" style={{ color: getTrendColor() }}>
              {icon}
            </div>
          )}
          {change && <div className="text-sm text-black">{change}</div>}
        </div>
      </div>
    </div>
  );
};

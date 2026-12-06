"use client";

import type React from "react";
import classes from "../../app/dashboard/dashboard.module.css";
import {
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
} from "recharts";
import { useIsMobile } from "@/hooks/use-mobile";
import { GitCommitHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatAmount } from "@/lib/currency";

interface RidesChartProps {
  ridesChartData: [];
  currency?: string;
}

export function RidesChart({ ridesChartData, currency = "USD" }: RidesChartProps) {
  const isMobile = useIsMobile();
  const t = useTranslations("dashboard");

  const chartData = ridesChartData;
  return (
    <div className="chart-container p-3">
      <div className="chart-header mb-6" style={{ position: `relative` }}>
        <h2 style={{ fontSize: `20px`, fontWeight: `600` }}>{t("rides")}</h2>
        <div
          style={{ left: isMobile ? `18%` : `40%`, position: `relative` }}
          className="flex chart-legend mt-4"
        >
          <div className="flex legend-item mr-4">
            <GitCommitHorizontal
              size={40}
              style={{ color: `#2C6FFF`, marginTop: `-8px` }}
            />
            <span style={{ fontSize: `16px`, fontWeight: `600` }}>
              {t("rides")}
            </span>
          </div>
          <div className="legend-item flex">
            <div className={classes.amountChartIcon}></div>
            <span style={{ fontSize: `16px`, fontWeight: `600` }}>
              {t("amount")}
            </span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#666" }}
          />
          <YAxis
            yAxisId="left"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#666" }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: "#666" }}
            tickFormatter={(value: number) => value.toLocaleString("en-US")}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e1e5e9",
              borderRadius: "8px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            }}
            formatter={(value: any, name: any) =>
              name === "Amount"
                ? [formatAmount(currency, value), name]
                : [value, name]
            }
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="rides"
            stroke="#4a90e2"
            strokeWidth={1}
            dot={{ fill: "#FFFFFF", strokeWidth: 2, r: 3 }}
            name="Rides"
          />
          <Bar
            yAxisId="right"
            dataKey="amount"
            fill="var(--brand-primary)"
            radius={[2, 2, 0, 0]}
            name="Amount"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

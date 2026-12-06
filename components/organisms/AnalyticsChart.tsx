"use client"

import type React from "react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface AnalyticsChartProps {
  title: string
  data: Array<{ name: string; value: number; secondary?: number }>
  primaryColor?: string
  secondaryColor?: string
}

export const AnalyticsChart: React.FC<AnalyticsChartProps> = ({
  title,
  data,
  primaryColor = "#ff6b35",
  secondaryColor = "#4a90e2",
}) => {
  return (
    <div className="chart-container">
      <div className="chart-header">
        <h3 className="chart-title">{title}</h3>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <defs>
            <linearGradient id="colorPrimary" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3} />
              <stop offset="95%" stopColor={primaryColor} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorSecondary" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={secondaryColor} stopOpacity={0.3} />
              <stop offset="95%" stopColor={secondaryColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#666" }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#666" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e1e5e9",
              borderRadius: "8px",
              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            }}
          />
          <Area type="monotone" dataKey="value" stroke={primaryColor} fillOpacity={1} fill="url(#colorPrimary)" />
          {data[0]?.secondary !== undefined && (
            <Area
              type="monotone"
              dataKey="secondary"
              stroke={secondaryColor}
              fillOpacity={1}
              fill="url(#colorSecondary)"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

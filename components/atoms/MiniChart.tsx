"use client"

import type React from "react"
import { LineChart, Line, ResponsiveContainer } from "recharts"

interface MiniChartProps {
  data: Array<{ value: number }>
  color?: string
  height?: number
}

export const MiniChart: React.FC<MiniChartProps> = ({ data, color = "#ff6b35", height = 40 }) => {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}

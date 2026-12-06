import type React from "react"

interface StatCardProps {
  title: string
  value: string | number
  icon?: React.ReactNode
  change?: string
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon, change }) => {
  return (
    <div className="stat-card">
      <div className="stat-header">
        <span className="stat-title">{title}</span>
        {icon && <div className="stat-icon">{icon}</div>}
      </div>
      <div className="stat-value">{value}</div>
      {change && <div className="stat-change">{change}</div>}
    </div>
  )
}

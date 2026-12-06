import type React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Car, X, Check } from "lucide-react"

export const DashboardStats: React.FC = () => {
  const stats = [
    {
      title: "Paid Rides",
      value: "0",
      icon: Check,
      change: "IDR 0.00",
      color: "text-green-600",
    },
    {
      title: "Unpaid Rides",
      value: "0",
      icon: Car,
      change: "IDR 0.00",
      color: "text-blue-600",
    },
    {
      title: "Cancelled Rides",
      value: "4",
      icon: X,
      change: "Credit: USD 900.00, Consumed: USD 600.00, Available: USD 100.00",
      color: "text-red-600",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => {
        const IconComponent = stat.icon
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <IconComponent className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

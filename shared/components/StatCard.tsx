import { Paper, Text, Group, ThemeIcon } from "@mantine/core"
import type { ReactNode } from "react"

interface StatCardProps {
  title: string
  value: string | number
  icon?: ReactNode
  change?: string
  color?: string
}

export const StatCard = ({ title, value, icon, change, color = "orange" }: StatCardProps) => {
  return (
    <Paper withBorder p="md" radius="md">
      <Group justify="space-between">
        <div>
          <Text c="dimmed" tt="uppercase" fw={700} fz="xs">
            {title}
          </Text>
          <Text fw={700} fz="xl">
            {value}
          </Text>
          {change && (
            <Text c={change.startsWith("+") ? "teal" : "red"} fz="sm" fw={500}>
              {change}
            </Text>
          )}
        </div>
        {icon && (
          <ThemeIcon color={color} variant="light" size={38} radius="md">
            {icon}
          </ThemeIcon>
        )}
      </Group>
    </Paper>
  )
}

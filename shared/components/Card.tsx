import { Card as MantineCard, type CardProps } from "@mantine/core"
import { forwardRef, type ReactNode } from "react"

interface CustomCardProps extends Omit<CardProps, "children"> {
  children: ReactNode
}

export const Card = forwardRef<HTMLDivElement, CustomCardProps>(({ children, ...props }, ref) => {
  return (
    <MantineCard ref={ref} shadow="sm" padding="lg" radius="md" withBorder {...props}>
      {children}
    </MantineCard>
  )
})

Card.displayName = "Card"

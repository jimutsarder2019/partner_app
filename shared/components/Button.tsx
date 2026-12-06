import React from "react"
import { Button as MantineButton, type ButtonProps } from "@mantine/core"

interface CustomButtonProps extends ButtonProps {
  variant?: "filled" | "outline" | "light" | "subtle" | "default"
}

export const Button = React.forwardRef<HTMLButtonElement, CustomButtonProps>(
  ({ variant = "filled", ...props }, ref) => {
    return <MantineButton ref={ref} variant={variant} {...props} />
  },
)

Button.displayName = "Button"

import { Select as MantineSelect, type SelectProps } from "@mantine/core"
import { forwardRef } from "react"

interface CustomSelectProps extends SelectProps {
  error?: string
}

export const Select = forwardRef<HTMLInputElement, CustomSelectProps>(({ error, ...props }, ref) => {
  return <MantineSelect ref={ref} error={error} {...props} />
})

Select.displayName = "Select"

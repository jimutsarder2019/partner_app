import { TextInput, type TextInputProps } from "@mantine/core"
import { forwardRef } from "react"

interface CustomInputProps extends TextInputProps {
  error?: string
}

export const Input = forwardRef<HTMLInputElement, CustomInputProps>(({ error, ...props }, ref) => {
  return <TextInput ref={ref} error={error} {...props} />
})

Input.displayName = "Input"

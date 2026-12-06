"use client"

import type React from "react"
import { TextInput, PasswordInput, Select, Checkbox, Radio, Group, Stack } from "@mantine/core"
import { forwardRef, type ReactNode } from "react"

interface FormFieldProps {
  label: string
  placeholder?: string
  required?: boolean
  error?: string
}

interface TextFieldProps extends FormFieldProps {
  type?: "text" | "email" | "tel"
  value: string
  onChange: (value: string) => void
}

interface PasswordFieldProps extends FormFieldProps {
  value: string
  onChange: (value: string) => void
  visible?: boolean
  onVisibilityChange?: (visible: boolean) => void
}

interface SelectFieldProps extends FormFieldProps {
  data: Array<{ value: string; label: string }>
  value: string | null
  onChange: (value: string | null) => void
}

interface CheckboxFieldProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

interface RadioFieldProps {
  label: string
  value: string
  checked: boolean
  onChange: (value: string) => void
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, type = "text", placeholder, required, error, value, onChange, ...props }, ref) => {
    return (
      <TextInput
        ref={ref}
        label={label}
        type={type}
        placeholder={placeholder}
        required={required}
        error={error}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
    )
  },
)

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ label, placeholder, required, error, value, onChange, visible, onVisibilityChange, ...props }, ref) => {
    return (
      <PasswordInput
        ref={ref}
        label={label}
        placeholder={placeholder}
        required={required}
        error={error}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        visible={visible}
        onVisibilityChange={onVisibilityChange}
        {...props}
      />
    )
  },
)

export const SelectField = forwardRef<HTMLInputElement, SelectFieldProps>(
  ({ label, placeholder, required, error, data, value, onChange, ...props }, ref) => {
    return (
      <Select
        ref={ref}
        label={label}
        placeholder={placeholder}
        required={required}
        error={error}
        data={data}
        value={value}
        onChange={onChange}
        {...props}
      />
    )
  },
)

export const CheckboxField = ({ label, checked, onChange }: CheckboxFieldProps) => {
  return <Checkbox label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} />
}

export const RadioField = ({ label, value, checked, onChange }: RadioFieldProps) => {
  return <Radio label={label} value={value} checked={checked} onChange={(e) => onChange(e.target.value)} />
}

interface FormActionsProps {
  children: ReactNode
  align?: "left" | "center" | "right"
}

export const FormActions = ({ children, align = "right" }: FormActionsProps) => {
  return (
    <Group justify={align} mt="md">
      {children}
    </Group>
  )
}

interface FormContainerProps {
  children: ReactNode
  onSubmit?: (e: React.FormEvent) => void
}

export const FormContainer = ({ children, onSubmit }: FormContainerProps) => {
  return (
    <form onSubmit={onSubmit}>
      <Stack gap="md">{children}</Stack>
    </form>
  )
}

TextField.displayName = "TextField"
PasswordField.displayName = "PasswordField"
SelectField.displayName = "SelectField"

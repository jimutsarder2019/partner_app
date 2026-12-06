"use client"

import type React from "react"

import { Input } from "../atoms/Input"

interface InputGroupProps {
  label: string
  type?: string
  placeholder?: string
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  required?: boolean
}

export const InputGroup: React.FC<InputGroupProps> = ({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  required = false,
}) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <Input type={type} placeholder={placeholder} value={value} onChange={onChange} required={required} />
    </div>
  )
}

import { Modal as MantineModal, type ModalProps } from "@mantine/core"
import type { ReactNode } from "react"

interface CustomModalProps extends Omit<ModalProps, "children"> {
  children: ReactNode
  title?: string
}

export const Modal = ({ children, title, ...props }: CustomModalProps) => {
  return (
    <MantineModal
      title={title}
      centered
      overlayProps={{
        backgroundOpacity: 0.2,
        blur: 1,
      }}
      {...props}
    >
      {children}
    </MantineModal>
  )
}

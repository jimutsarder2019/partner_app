import { notifications } from "@mantine/notifications"

export const useNotification = () => {
  const showSuccess = (message: string, title?: string) => {
    notifications.show({
      title: title || "Success",
      message,
      color: "green",
    })
  }

  const showError = (message: string, title?: string) => {
    notifications.show({
      title: title || "Error",
      message,
      color: "red",
    })
  }

  const showInfo = (message: string, title?: string) => {
    notifications.show({
      title: title || "Info",
      message,
      color: "blue",
    })
  }

  const showWarning = (message: string, title?: string) => {
    notifications.show({
      title: title || "Warning",
      message,
      color: "yellow",
    })
  }

  return {
    showSuccess,
    showError,
    showInfo,
    showWarning,
  }
}

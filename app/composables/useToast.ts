interface ToastMessage {
  id: number
  message: string
}

let nextToastId = 0

export function useToast() {
  const toasts = useState<ToastMessage[]>('toast-messages', () => [])

  function dismiss(id: number) {
    toasts.value = toasts.value.filter(toast => toast.id !== id)
  }

  function success(message: string) {
    const id = ++nextToastId
    toasts.value.push({ id, message })
    setTimeout(() => dismiss(id), 3500)
  }

  return { toasts: readonly(toasts), success, dismiss }
}
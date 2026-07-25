export function getErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = (error as { data?: { message?: unknown } }).data
    if (typeof data?.message === 'string' && data.message.trim()) return data.message
  }

  if (error instanceof Error && error.message.trim()) return error.message
  return fallback
}
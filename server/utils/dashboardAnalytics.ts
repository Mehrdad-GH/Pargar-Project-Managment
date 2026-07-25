export interface CompletionTrendPoint {
  date: string
  completed: number
}

export function buildCompletionTrend(
  tasks: Array<{ updatedAt: Date }>,
  now = new Date(),
): CompletionTrendPoint[] {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const counts = new Map<string, number>()

  for (const task of tasks) {
    const date = task.updatedAt.toISOString().slice(0, 10)
    counts.set(date, (counts.get(date) ?? 0) + 1)
  }

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(end)
    date.setUTCDate(end.getUTCDate() - (6 - index))
    const key = date.toISOString().slice(0, 10)
    return { date: key, completed: counts.get(key) ?? 0 }
  })
}

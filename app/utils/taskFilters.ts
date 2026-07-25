import type { Task } from '~/composables/useTasks'

export function filterTasksByAssignee(tasks: Task[], onlyMine: boolean, userId: string | undefined) {
  if (!onlyMine) return tasks
  if (!userId) return []
  return tasks.filter(task => task.assignee?.id === userId)
}

import type { Task } from '~/composables/useTasks'

export interface TaskFilterOptions {
  onlyMine: boolean
  userId: string | undefined
  assigneeId: string
}

export function filterTasks(tasks: Task[], options: TaskFilterOptions) {
  return tasks.filter((task) => {
    if (options.onlyMine && task.assignee?.id !== options.userId) return false
    if (options.assigneeId === 'all') return true
    if (options.assigneeId === 'unassigned') return task.assignee === null
    return task.assignee?.id === options.assigneeId
  })
}

import { useQuery } from '@tanstack/vue-query'

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE'

export interface DashboardRecentTask {
  id: string
  title: string
  status: TaskStatus
  projectId: string
  projectName: string
  dueDate: string | null
  updatedAt: string
}

export interface DashboardSummaryResponse {
  stats: {
    totalProjects: number
    openTasks: number
    doneTasks: number
    upcomingDeadlines: number
  }
  taskStatusBreakdown: Record<TaskStatus, number>
  completionTrend: Array<{ date: string, completed: number }>
  recentTasks: DashboardRecentTask[]
  recentProjectActivity: DashboardRecentTask[]
}

export const TASK_STATUS_LABELS: Record<TaskStatus, { label: string, variant: 'default' | 'secondary' | 'outline' }> = {
  TODO: { label: 'در انتظار', variant: 'secondary' },
  IN_PROGRESS: { label: 'در حال انجام', variant: 'default' },
  DONE: { label: 'انجام شده', variant: 'outline' },
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => $fetch<DashboardSummaryResponse>('/api/dashboard/summary'),
  })
}

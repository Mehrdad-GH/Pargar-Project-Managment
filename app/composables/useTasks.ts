import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type { CreateTaskInput, TaskStatus, UpdateTaskInput } from '../../shared/schemas/task.schema'

export interface TaskAssignee {
  id: string
  name: string
  email: string
  avatarUrl: string | null
}

export interface Task {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  projectId: string
  assignee: TaskAssignee | null
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

interface TasksResponse {
  tasks: Task[]
}

interface TaskResponse {
  task: Task
}

type CreateTaskPayload = Omit<CreateTaskInput, 'projectId'>

export function useTasks(projectId: MaybeRefOrGetter<string>) {
  const queryClient = useQueryClient()
  const queryKey = computed(() => ['projects', toValue(projectId), 'tasks'])

  const invalidateTaskQueries = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKey.value }),
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] }),
    ])
  }

  const tasksQuery = useQuery({
    queryKey,
    queryFn: () => $fetch<TasksResponse>(`/api/projects/${toValue(projectId)}/tasks`),
    enabled: computed(() => Boolean(toValue(projectId))),
  })

  const createTask = useMutation({
    mutationFn: (payload: CreateTaskPayload) => $fetch<TaskResponse>('/api/tasks', {
      method: 'POST',
      body: { ...payload, projectId: toValue(projectId) },
    }),
    onSuccess: invalidateTaskQueries,
  })

  const updateTask = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTaskInput }) =>
      $fetch<TaskResponse>(`/api/tasks/${id}`, { method: 'PATCH', body: payload }),
    onSuccess: invalidateTaskQueries,
  })

  const deleteTask = useMutation({
    mutationFn: (id: string) => $fetch(`/api/tasks/${id}`, { method: 'DELETE' }),
    onSuccess: invalidateTaskQueries,
  })

  return { tasksQuery, createTask, updateTask, deleteTask }
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

export interface Project {
  id: string
  name: string
  description: string | null
  role: 'OWNER' | 'MEMBER'
  createdAt: string
  updatedAt: string
}

interface ProjectsResponse {
  projects: Project[]
}

interface ProjectPayload {
  name: string
  description: string | null
}

export function useProjects() {
  const queryClient = useQueryClient()
  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => $fetch<ProjectsResponse>('/api/projects'),
  })

  const createProject = useMutation({
    mutationFn: (payload: ProjectPayload) => $fetch('/api/projects', { method: 'POST', body: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  })

  const updateProject = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ProjectPayload }) =>
      $fetch(`/api/projects/${id}`, { method: 'PATCH', body: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  })

  const deleteProject = useMutation({
    mutationFn: (id: string) => $fetch(`/api/projects/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  })

  return { projectsQuery, createProject, updateProject, deleteProject }
}

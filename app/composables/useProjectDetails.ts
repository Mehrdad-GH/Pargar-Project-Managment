import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'

export interface ProjectMember {
  userId: string
  name: string
  email: string
  avatarUrl: string | null
  role: 'OWNER' | 'MEMBER'
  joinedAt: string
}

export interface ProjectDetails {
  id: string
  name: string
  description: string | null
  role: 'OWNER' | 'MEMBER'
  createdAt: string
  updatedAt: string
  members: ProjectMember[]
}

interface ProjectDetailsResponse {
  project: ProjectDetails
}

export function useProjectDetails(projectId: MaybeRefOrGetter<string>) {
  const queryClient = useQueryClient()
  const queryKey = computed(() => ['projects', toValue(projectId)])

  const projectQuery = useQuery({
    queryKey,
    queryFn: () => $fetch<ProjectDetailsResponse>(`/api/projects/${toValue(projectId)}`),
  })

  const addMember = useMutation({
    mutationFn: (email: string) => $fetch(`/api/projects/${toValue(projectId)}/members`, {
      method: 'POST',
      body: { email },
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKey.value }),
  })

  const removeMember = useMutation({
    mutationFn: (userId: string) => $fetch(`/api/projects/${toValue(projectId)}/members/${userId}`, {
      method: 'DELETE',
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKey.value }),
  })

  return { projectQuery, addMember, removeMember }
}

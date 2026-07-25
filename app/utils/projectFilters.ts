import type { Project } from '~/composables/useProjects'

export function filterProjectsByName(projects: Project[], search: string) {
  const normalizedSearch = search.trim().toLocaleLowerCase()
  if (!normalizedSearch) return projects
  return projects.filter(project => project.name.toLocaleLowerCase().includes(normalizedSearch))
}
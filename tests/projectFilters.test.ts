import { describe, expect, it } from 'bun:test'
import type { Project } from '../app/composables/useProjects'
import { filterProjectsByName } from '../app/utils/projectFilters'

const projects = [
  { id: '1', name: 'وب‌سایت شرکت' },
  { id: '2', name: 'Mobile App' },
  { id: '3', name: 'داشبورد فروش' },
] as Project[]

describe('filterProjectsByName', () => {
  it('returns all projects for blank search input', () => {
    expect(filterProjectsByName(projects, '   ')).toEqual(projects)
  })

  it('matches project names case-insensitively after trimming input', () => {
    expect(filterProjectsByName(projects, '  mobile  ').map(project => project.id)).toEqual(['2'])
    expect(filterProjectsByName(projects, 'فروش').map(project => project.id)).toEqual(['3'])
  })
})

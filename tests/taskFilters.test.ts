import { describe, expect, it } from 'bun:test'
import type { Task } from '../app/composables/useTasks'
import { filterTasksByAssignee } from '../app/utils/taskFilters'

const tasks = [
  { id: 'mine', assignee: { id: 'user-1' } },
  { id: 'theirs', assignee: { id: 'user-2' } },
  { id: 'unassigned', assignee: null },
] as Task[]

describe('filterTasksByAssignee', () => {
  it('returns every task when the personal filter is disabled', () => {
    expect(filterTasksByAssignee(tasks, false, 'user-1')).toEqual(tasks)
  })

  it('returns only tasks assigned to the authenticated user', () => {
    expect(filterTasksByAssignee(tasks, true, 'user-1').map(task => task.id)).toEqual(['mine'])
  })

  it('returns no tasks when the personal filter is enabled without a user ID', () => {
    expect(filterTasksByAssignee(tasks, true, undefined)).toEqual([])
  })
})

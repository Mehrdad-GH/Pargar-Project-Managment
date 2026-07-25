import { describe, expect, it } from 'bun:test'
import type { Task } from '../app/composables/useTasks'
import { filterTasks } from '../app/utils/taskFilters'

const tasks = [
  { id: 'mine', assignee: { id: 'user-1' } },
  { id: 'theirs', assignee: { id: 'user-2' } },
  { id: 'unassigned', assignee: null },
] as Task[]

describe('filterTasks', () => {
  it('filters by assignee while preserving all tasks for the all option', () => {
    expect(filterTasks(tasks, { onlyMine: false, userId: 'user-1', assigneeId: 'all' })).toEqual(tasks)
    expect(filterTasks(tasks, { onlyMine: false, userId: 'user-1', assigneeId: 'user-2' }).map(task => task.id)).toEqual(['theirs'])
    expect(filterTasks(tasks, { onlyMine: false, userId: 'user-1', assigneeId: 'unassigned' }).map(task => task.id)).toEqual(['unassigned'])
  })

  it('combines only mine and assignee filters with AND semantics', () => {
    expect(filterTasks(tasks, { onlyMine: true, userId: 'user-1', assigneeId: 'user-1' }).map(task => task.id)).toEqual(['mine'])
    expect(filterTasks(tasks, { onlyMine: true, userId: 'user-1', assigneeId: 'user-2' })).toEqual([])
  })
})

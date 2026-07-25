import { describe, expect, it } from 'bun:test'
import { buildCompletionTrend } from '../server/utils/dashboardAnalytics'

describe('buildCompletionTrend', () => {
  it('returns seven consecutive days with completed task counts', () => {
    const now = new Date('2026-07-25T15:00:00.000Z')
    const tasks = [
      { updatedAt: new Date('2026-07-25T10:00:00.000Z') },
      { updatedAt: new Date('2026-07-23T10:00:00.000Z') },
      { updatedAt: new Date('2026-07-23T23:59:59.000Z') },
    ]

    expect(buildCompletionTrend(tasks, now)).toEqual([
      { date: '2026-07-19', completed: 0 },
      { date: '2026-07-20', completed: 0 },
      { date: '2026-07-21', completed: 0 },
      { date: '2026-07-22', completed: 0 },
      { date: '2026-07-23', completed: 2 },
      { date: '2026-07-24', completed: 0 },
      { date: '2026-07-25', completed: 1 },
    ])
  })
})

import { TaskStatus } from '../../../app/generated/prisma/client'
import { prisma } from '../../utils/prisma'
import { buildCompletionTrend } from '../../utils/dashboardAnalytics'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = session.user.id

  const now = new Date()
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const sixDaysAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6))

  try {
    const [
      totalProjects,
      openTasks,
      doneTasks,
      upcomingDeadlines,
      recentTasks,
      taskStatusGroups,
      recentlyCompletedTasks,
      recentProjectActivity,
    ] = await Promise.all([
      prisma.projectMember.count({ where: { userId } }),
      prisma.task.count({
        where: {
          assigneeId: userId,
          status: { in: [TaskStatus.TODO, TaskStatus.IN_PROGRESS] },
        },
      }),
      prisma.task.count({
        where: {
          assigneeId: userId,
          status: TaskStatus.DONE,
        },
      }),
      prisma.task.count({
        where: {
          assigneeId: userId,
          status: { not: TaskStatus.DONE },
          dueDate: { gte: now, lte: sevenDaysFromNow },
        },
      }),
      prisma.task.findMany({
        where: { assigneeId: userId },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        select: {
          id: true,
          title: true,
          status: true,
          dueDate: true,
          updatedAt: true,
          project: { select: { id: true, name: true } },
        },
      }),
      prisma.task.groupBy({
        by: ['status'],
        where: { assigneeId: userId },
        _count: { _all: true },
      }),
      prisma.task.findMany({
        where: {
          assigneeId: userId,
          status: TaskStatus.DONE,
          updatedAt: { gte: sixDaysAgo, lte: now },
        },
        select: { updatedAt: true },
      }),
      prisma.task.findMany({
        where: { project: { members: { some: { userId } } } },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        select: { id: true, title: true, status: true, updatedAt: true, project: { select: { id: true, name: true } } },
      }),
    ])

    const taskStatusBreakdown = {
      TODO: 0,
      IN_PROGRESS: 0,
      DONE: 0,
    }

    for (const group of taskStatusGroups) {
      taskStatusBreakdown[group.status] = group._count._all
    }

    return {
      stats: {
        totalProjects,
        openTasks,
        doneTasks,
        upcomingDeadlines,
      },
      taskStatusBreakdown,
      completionTrend: buildCompletionTrend(recentlyCompletedTasks, now),
      recentTasks: recentTasks.map(task => ({
        id: task.id,
        title: task.title,
        status: task.status,
        projectId: task.project.id,
        projectName: task.project.name,
        dueDate: task.dueDate?.toISOString() ?? null,
        updatedAt: task.updatedAt.toISOString(),
      })),
      recentProjectActivity: recentProjectActivity.map(task => ({
        id: task.id,
        title: task.title,
        status: task.status,
        projectId: task.project.id,
        projectName: task.project.name,
        dueDate: null,
        updatedAt: task.updatedAt.toISOString(),
      })),
    }
  } catch {
    throw createError({
      statusCode: 500,
      message: 'خطا در دریافت اطلاعات داشبورد',
    })
  }
})

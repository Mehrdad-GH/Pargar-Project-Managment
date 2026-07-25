import { TaskStatus } from '../../../app/generated/prisma/client'
import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = session.user.id

  const now = new Date()
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  try {
    const [
      totalProjects,
      openTasks,
      doneTasks,
      upcomingDeadlines,
      recentTasks,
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
    ])

    return {
      stats: {
        totalProjects,
        openTasks,
        doneTasks,
        upcomingDeadlines,
      },
      recentTasks: recentTasks.map(task => ({
        id: task.id,
        title: task.title,
        status: task.status,
        projectId: task.project.id,
        projectName: task.project.name,
        dueDate: task.dueDate?.toISOString() ?? null,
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

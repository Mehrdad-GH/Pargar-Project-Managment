import { prisma } from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const projectId = getRouterParam(event, 'id')

  if (!projectId) {
    throw createError({ statusCode: 400, message: 'شناسه پروژه الزامی است' })
  }

  const membership = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId: session.user.id, projectId } },
    select: { id: true },
  })

  if (!membership) {
    throw createError({ statusCode: 404, message: 'پروژه پیدا نشد' })
  }

  try {
    const tasks = await prisma.task.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        projectId: true,
        dueDate: true,
        createdAt: true,
        updatedAt: true,
        assignee: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
      },
    })

    return {
      tasks: tasks.map(task => ({
        ...task,
        dueDate: task.dueDate?.toISOString() ?? null,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
      })),
    }
  } catch {
    throw createError({ statusCode: 500, message: 'خطا در دریافت تسک‌ها' })
  }
})

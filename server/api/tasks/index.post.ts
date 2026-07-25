import { TaskStatus } from '../../../app/generated/prisma/client'
import { createTaskSchema } from '../../../shared/schemas/task.schema'
import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const result = createTaskSchema.safeParse(await readBody(event))

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0]?.message ?? 'اطلاعات تسک معتبر نیست',
    })
  }

  const membership = await prisma.projectMember.findUnique({
    where: {
      userId_projectId: {
        userId: session.user.id,
        projectId: result.data.projectId,
      },
    },
    select: { id: true },
  })

  if (!membership) {
    throw createError({ statusCode: 404, message: 'پروژه پیدا نشد' })
  }

  try {
    const task = await prisma.task.create({
      data: {
        projectId: result.data.projectId,
        title: result.data.title,
        status: TaskStatus.TODO,
      },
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

    setResponseStatus(event, 201)
    return {
      task: {
        ...task,
        dueDate: task.dueDate?.toISOString() ?? null,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
      },
    }
  } catch {
    throw createError({ statusCode: 500, message: 'خطا در ایجاد تسک' })
  }
})

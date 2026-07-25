import { updateTaskSchema } from '../../../shared/schemas/task.schema'
import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const taskId = getRouterParam(event, 'id')
  const result = updateTaskSchema.safeParse(await readBody(event))

  if (!taskId) {
    throw createError({ statusCode: 400, message: 'شناسه تسک الزامی است' })
  }

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0]?.message ?? 'اطلاعات تسک معتبر نیست',
    })
  }

  const taskAccess = await prisma.task.findUnique({
    where: {
      id: taskId,
    },
    select: {
      projectId: true,
      project: {
        select: {
          members: {
            where: { userId: session.user.id },
            select: { id: true },
            take: 1,
          },
        },
      },
    },
  })

  if (!taskAccess || taskAccess.project.members.length === 0) {
    throw createError({ statusCode: 404, message: 'تسک پیدا نشد' })
  }

  if (result.data.assigneeId) {
    const assigneeMembership = await prisma.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId: result.data.assigneeId,
          projectId: taskAccess.projectId,
        },
      },
      select: { id: true },
    })

    if (!assigneeMembership) {
      throw createError({ statusCode: 400, message: 'مسئول انتخاب‌شده عضو این پروژه نیست' })
    }
  }

  try {
    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        title: result.data.title,
        description: result.data.description,
        status: result.data.status,
        assigneeId: result.data.assigneeId,
        dueDate: result.data.dueDate === undefined
          ? undefined
          : result.data.dueDate === null
            ? null
            : new Date(result.data.dueDate),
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

    return {
      task: {
        ...task,
        dueDate: task.dueDate?.toISOString() ?? null,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
      },
    }
  } catch {
    throw createError({ statusCode: 500, message: 'خطا در ویرایش تسک' })
  }
})

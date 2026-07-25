import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const taskId = getRouterParam(event, 'id')

  if (!taskId) {
    throw createError({ statusCode: 400, message: 'شناسه تسک الزامی است' })
  }

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: {
      id: true,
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

  if (!task || task.project.members.length === 0) {
    throw createError({ statusCode: 404, message: 'تسک پیدا نشد' })
  }

  try {
    await prisma.task.delete({ where: { id: taskId } })
    setResponseStatus(event, 204)
    return null
  } catch {
    throw createError({ statusCode: 404, message: 'تسک پیدا نشد' })
  }
})

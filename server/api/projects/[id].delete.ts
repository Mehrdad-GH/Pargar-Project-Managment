import { ProjectRole } from '../../../app/generated/prisma/client'
import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const projectId = getRouterParam(event, 'id')

  if (!projectId) {
    throw createError({ statusCode: 400, message: 'شناسه پروژه الزامی است' })
  }

  const membership = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId: session.user.id, projectId } },
    select: { role: true },
  })

  if (!membership) {
    throw createError({ statusCode: 404, message: 'پروژه پیدا نشد' })
  }

  if (membership.role !== ProjectRole.OWNER) {
    throw createError({ statusCode: 403, message: 'فقط مالک پروژه می‌تواند آن را حذف کند' })
  }

  try {
    await prisma.$transaction([
      prisma.task.deleteMany({ where: { projectId } }),
      prisma.projectMember.deleteMany({ where: { projectId } }),
      prisma.project.delete({ where: { id: projectId } }),
    ])
    setResponseStatus(event, 204)
    return null
  } catch {
    throw createError({ statusCode: 404, message: 'پروژه پیدا نشد' })
  }
})

import { ProjectRole } from '../../../../../app/generated/prisma/client'
import { prisma } from '../../../../utils/prisma'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const projectId = getRouterParam(event, 'id')
  const userId = getRouterParam(event, 'userId')

  if (!projectId || !userId) {
    throw createError({ statusCode: 400, message: 'شناسه پروژه و کاربر الزامی است' })
  }

  const ownerMembership = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId: session.user.id, projectId } },
    select: { role: true },
  })

  if (!ownerMembership) {
    throw createError({ statusCode: 404, message: 'پروژه پیدا نشد' })
  }

  if (ownerMembership.role !== ProjectRole.OWNER) {
    throw createError({ statusCode: 403, message: 'فقط مالک پروژه می‌تواند عضو حذف کند' })
  }

  const targetMembership = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId, projectId } },
    select: { role: true },
  })

  if (!targetMembership) {
    throw createError({ statusCode: 404, message: 'عضو پروژه پیدا نشد' })
  }

  if (targetMembership.role === ProjectRole.OWNER) {
    throw createError({ statusCode: 400, message: 'مالک پروژه قابل حذف نیست' })
  }

  try {
    await prisma.projectMember.delete({
      where: { userId_projectId: { userId, projectId } },
    })
    setResponseStatus(event, 204)
    return null
  } catch {
    throw createError({ statusCode: 404, message: 'عضو پروژه پیدا نشد' })
  }
})

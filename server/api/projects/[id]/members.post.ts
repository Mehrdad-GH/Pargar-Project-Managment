import { ProjectRole } from '../../../../app/generated/prisma/client'
import { prisma } from '../../../utils/prisma'
import { addProjectMemberSchema } from '../../../utils/project-member-validation'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const projectId = getRouterParam(event, 'id')
  const result = addProjectMemberSchema.safeParse(await readBody(event))

  if (!projectId) {
    throw createError({ statusCode: 400, message: 'شناسه پروژه الزامی است' })
  }

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0]?.message ?? 'ایمیل معتبر نیست',
    })
  }

  const ownerMembership = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId: session.user.id, projectId } },
    select: { role: true },
  })

  if (!ownerMembership) {
    throw createError({ statusCode: 404, message: 'پروژه پیدا نشد' })
  }

  if (ownerMembership.role !== ProjectRole.OWNER) {
    throw createError({ statusCode: 403, message: 'فقط مالک پروژه می‌تواند عضو اضافه کند' })
  }

  const user = await prisma.user.findUnique({
    where: { email: result.data.email },
    select: { id: true, name: true, email: true, avatarUrl: true },
  })

  if (!user) {
    throw createError({ statusCode: 404, message: 'کاربری با این ایمیل پیدا نشد' })
  }

  const existingMembership = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId: user.id, projectId } },
  })

  if (existingMembership) {
    throw createError({ statusCode: 409, message: 'این کاربر قبلاً عضو پروژه است' })
  }

  try {
    const membership = await prisma.projectMember.create({
      data: { userId: user.id, projectId, role: ProjectRole.MEMBER },
      select: { role: true, createdAt: true },
    })

    setResponseStatus(event, 201)
    return {
      member: {
        userId: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        role: membership.role,
        joinedAt: membership.createdAt.toISOString(),
      },
    }
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      throw createError({ statusCode: 409, message: 'این کاربر قبلاً عضو پروژه است' })
    }
    throw createError({ statusCode: 500, message: 'خطا در افزودن عضو' })
  }
})

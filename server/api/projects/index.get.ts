import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = session.user.id

  try {
    const memberships = await prisma.projectMember.findMany({
      where: { userId },
      orderBy: { project: { updatedAt: 'desc' } },
      select: {
        role: true,
        project: {
          select: {
            id: true,
            name: true,
            description: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    })

    return {
      projects: memberships.map(({ role, project }) => ({
        ...project,
        role,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
      })),
    }
  } catch {
    throw createError({ statusCode: 500, message: 'خطا در دریافت پروژه‌ها' })
  }
})

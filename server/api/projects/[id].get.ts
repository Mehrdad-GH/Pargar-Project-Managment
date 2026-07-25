import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const projectId = getRouterParam(event, 'id')

  if (!projectId) {
    throw createError({ statusCode: 400, message: 'شناسه پروژه الزامی است' })
  }

  try {
    const membership = await prisma.projectMember.findUnique({
      where: { userId_projectId: { userId: session.user.id, projectId } },
      select: {
        role: true,
        project: {
          select: {
            id: true,
            name: true,
            description: true,
            createdAt: true,
            updatedAt: true,
            members: {
              orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
              select: {
                role: true,
                createdAt: true,
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    avatarUrl: true,
                  },
                },
              },
            },
          },
        },
      },
    })

    if (!membership) {
      throw createError({ statusCode: 404, message: 'پروژه پیدا نشد' })
    }

    const { members, ...project } = membership.project
    return {
      project: {
        ...project,
        role: membership.role,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
        members: members.map(member => ({
          userId: member.user.id,
          name: member.user.name,
          email: member.user.email,
          avatarUrl: member.user.avatarUrl,
          role: member.role,
          joinedAt: member.createdAt.toISOString(),
        })),
      },
    }
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    throw createError({ statusCode: 500, message: 'خطا در دریافت اطلاعات پروژه' })
  }
})

import { prisma } from '../../utils/prisma'
import { updateProjectSchema } from '../../utils/project-validation'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const projectId = getRouterParam(event, 'id')
  const result = updateProjectSchema.safeParse(await readBody(event))

  if (!projectId) {
    throw createError({ statusCode: 400, message: 'شناسه پروژه الزامی است' })
  }

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0]?.message ?? 'اطلاعات پروژه معتبر نیست',
    })
  }

  const membership = await prisma.projectMember.findUnique({
    where: { userId_projectId: { userId: session.user.id, projectId } },
  })

  if (!membership) {
    throw createError({ statusCode: 404, message: 'پروژه پیدا نشد' })
  }

  try {
    const project = await prisma.project.update({
      where: { id: projectId },
      data: {
        name: result.data.name,
        description: result.data.description,
      },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return {
      project: {
        ...project,
        role: membership.role,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
      },
    }
  } catch {
    throw createError({ statusCode: 404, message: 'پروژه پیدا نشد' })
  }
})

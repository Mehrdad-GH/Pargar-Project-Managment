import { ProjectRole } from '../../../app/generated/prisma/client'
import { prisma } from '../../utils/prisma'
import { createProjectSchema } from '../../utils/project-validation'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const result = createProjectSchema.safeParse(await readBody(event))

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0]?.message ?? 'اطلاعات پروژه معتبر نیست',
    })
  }

  try {
    const project = await prisma.project.create({
      data: {
        name: result.data.name,
        description: result.data.description,
        members: {
          create: {
            userId: session.user.id,
            role: ProjectRole.OWNER,
          },
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    setResponseStatus(event, 201)
    return {
      project: {
        ...project,
        role: ProjectRole.OWNER,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
      },
    }
  } catch {
    throw createError({ statusCode: 500, message: 'خطا در ایجاد پروژه' })
  }
})

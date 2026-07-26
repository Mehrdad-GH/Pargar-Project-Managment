import { hashUserPassword, verifyUserPassword } from '../../utils/password'
import { prisma } from '../../utils/prisma'
import { updateCurrentUserSchema } from '../../utils/user-validation'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const result = updateCurrentUserSchema.safeParse(await readBody(event))

  if (!result.success) {
    throw createError({ statusCode: 400, message: result.error.issues[0]?.message ?? 'اطلاعات واردشده معتبر نیست' })
  }

  const { name, avatarUrl, currentPassword, newPassword } = result.data
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) throw createError({ statusCode: 404, message: 'کاربر پیدا نشد' })

  if (currentPassword && newPassword && !(await verifyUserPassword(currentPassword, user.passwordHash))) {
    throw createError({ statusCode: 400, message: 'رمز فعلی نادرست است' })
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(avatarUrl !== undefined ? { avatarUrl } : {}),
      ...(newPassword ? { passwordHash: await hashUserPassword(newPassword) } : {}),
    },
    select: { id: true, email: true, name: true, avatarUrl: true },
  })

  await setUserSession(event, { ...session, user: updatedUser })
  return { success: true, user: updatedUser }
})

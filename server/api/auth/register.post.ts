import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { hashUserPassword } from '../../utils/password'

const registerSchema = z.object({
  name: z.string().trim().min(1, 'نام الزامی است').max(100, 'نام نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
  email: z.string().trim().email('ایمیل معتبر نیست').transform(value => value.toLowerCase()),
  password: z.string().min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد'),
  confirmPassword: z.string().min(1, 'تکرار رمز عبور الزامی است'),
}).refine(value => value.password === value.confirmPassword, { message: 'رمز عبور و تکرار آن یکسان نیستند', path: ['confirmPassword'] })

export default defineEventHandler(async (event) => {
  const result = registerSchema.safeParse(await readBody(event))
  if (!result.success) throw createError({ statusCode: 400, message: result.error.errors[0]?.message ?? 'اطلاعات ثبت‌نام معتبر نیست' })
  const { name, email, password } = result.data
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) throw createError({ statusCode: 409, message: 'این ایمیل قبلاً ثبت شده است' })
  const user = await prisma.user.create({ data: { name, email, passwordHash: await hashUserPassword(password) }, select: { id: true, name: true, email: true, avatarUrl: true } })
  await setUserSession(event, { user, loginTime: new Date().toISOString() })
  setResponseStatus(event, 201)
  return { success: true, user }
})

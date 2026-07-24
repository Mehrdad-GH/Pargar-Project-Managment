import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { verifyUserPassword } from '../../utils/password'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  // Validate input with Zod
  const loginSchema = z.object({
    email: z.string().email('ایمیل معتبر نیست'),
    password: z.string().min(1, 'رمز عبور الزامی است')
  })
  
  const result = loginSchema.safeParse(body)
  
  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }
  
  const { email, password } = result.data
  
  // Find user in database
  const user = await prisma.user.findUnique({
    where: { email }
  })
  
  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'ایمیل یا رمز عبور اشتباه است'
    })
  }
  
  // Verify password
  const validPassword = await verifyUserPassword(password, user.passwordHash)
  
  if (!validPassword) {
    throw createError({
      statusCode: 401,
      message: 'ایمیل یا رمز عبور اشتباه است'
    })
  }
  
  // Create session
  await setUserSession(event, {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl
    },
    loginTime: new Date().toISOString()
  })
  
  return { 
    success: true, 
    user: { 
      id: user.id, 
      name: user.name, 
      email: user.email,
      avatarUrl: user.avatarUrl
    } 
  }
})
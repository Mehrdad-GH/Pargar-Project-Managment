import { z } from 'zod'

export const addProjectMemberSchema = z.object({
  email: z
    .string()
    .trim()
    .email('ایمیل معتبر نیست')
    .transform(email => email.toLowerCase()),
})

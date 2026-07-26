import { z } from 'zod'

const avatarUrlSchema = z.preprocess(
  value => typeof value === 'string' && value.trim() === '' ? null : value,
  z.string().trim().url('آدرس آواتار معتبر نیست').nullable(),
)

const optionalPasswordPair = z.object({
  currentPassword: z.string().min(1, 'رمز فعلی الزامی است'),
  newPassword: z.string().min(8, 'رمز جدید باید حداقل ۸ کاراکتر باشد'),
}).partial().refine(
  value => Boolean(value.currentPassword) === Boolean(value.newPassword),
  { message: 'برای تغییر رمز، رمز فعلی و رمز جدید را هر دو وارد کنید', path: ['newPassword'] },
)

export const updateCurrentUserSchema = z.object({
  name: z.string().trim().min(1, 'نام الزامی است').max(100, 'نام نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد').optional(),
  avatarUrl: avatarUrlSchema.optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8, 'رمز جدید باید حداقل ۸ کاراکتر باشد').optional(),
}).superRefine((value, context) => {
  const passwordResult = optionalPasswordPair.safeParse({
    currentPassword: value.currentPassword,
    newPassword: value.newPassword,
  })
  if (!passwordResult.success) {
    for (const issue of passwordResult.error.issues) context.addIssue(issue)
  }
  if (value.name === undefined && value.avatarUrl === undefined && value.currentPassword === undefined && value.newPassword === undefined) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'حداقل یک تغییر لازم است' })
  }
})

export type UpdateCurrentUserInput = z.infer<typeof updateCurrentUserSchema>

import { z } from 'zod'

const descriptionSchema = z
  .string()
  .trim()
  .max(1000, 'توضیحات نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد')
  .nullable()
  .optional()
  .transform(value => value || null)

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'نام پروژه الزامی است')
    .max(100, 'نام پروژه نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
  description: descriptionSchema,
})

export const updateProjectSchema = createProjectSchema

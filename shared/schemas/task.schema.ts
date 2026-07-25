import { z } from 'zod'

export const taskStatusSchema = z.enum(['TODO', 'IN_PROGRESS', 'DONE'])

const titleSchema = z
  .string()
  .trim()
  .min(1, 'عنوان تسک الزامی است')
  .max(200, 'عنوان تسک نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد')

const descriptionSchema = z
  .string()
  .trim()
  .max(2000, 'توضیحات نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد')
  .nullable()
  .transform(value => value || null)

const nullableIdSchema = z
  .string()
  .trim()
  .min(1, 'شناسه مسئول معتبر نیست')
  .nullable()

const dueDateSchema = z
  .string()
  .datetime({ offset: true, message: 'تاریخ سررسید معتبر نیست' })
  .nullable()

export const createTaskSchema = z.object({
  projectId: z.string().trim().min(1, 'شناسه پروژه الزامی است'),
  title: titleSchema,
}).strict()

export const updateTaskSchema = z.object({
  title: titleSchema.optional(),
  description: descriptionSchema.optional(),
  status: taskStatusSchema.optional(),
  assigneeId: nullableIdSchema.optional(),
  dueDate: dueDateSchema.optional(),
}).strict().refine(data => Object.keys(data).length > 0, {
  message: 'حداقل یک فیلد برای ویرایش الزامی است',
})

export type TaskStatus = z.infer<typeof taskStatusSchema>
export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>

import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { prisma } from '../../utils/prisma'

const allowedTypes = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
  ['image/webp', '.webp'],
])
const maxSize = 2 * 1024 * 1024

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const parts = await readMultipartFormData(event)
  const file = parts?.find(part => part.name === 'file')
  const extension = file?.type ? allowedTypes.get(file.type) : undefined

  if (!file?.data || !extension) throw createError({ statusCode: 400, message: 'فقط فایل PNG، JPG یا WEBP مجاز است' })
  if (file.data.length > maxSize) throw createError({ statusCode: 400, message: 'حجم آواتار نباید بیشتر از ۲ مگابایت باشد' })

  const directory = join(process.cwd(), 'public', 'uploads', 'avatars')
  await mkdir(directory, { recursive: true })
  const filename = `${session.user.id}-${randomUUID()}${extension}`
  await writeFile(join(directory, filename), file.data)
  const avatarUrl = `/uploads/avatars/${filename}`
  await prisma.user.update({ where: { id: session.user.id }, data: { avatarUrl } })
  await setUserSession(event, { ...session, user: { ...session.user, avatarUrl } })
  return { avatarUrl }
})

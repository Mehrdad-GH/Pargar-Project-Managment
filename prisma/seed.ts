import 'dotenv/config'
import { PrismaLibSql } from '@prisma/adapter-libsql'
import { PrismaClient, TaskStatus, ProjectRole } from '../app/generated/prisma/client'
import { hashUserPassword  } from '../server/utils/password'

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL ?? 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Starting database seeding...')

  // Clear existing data (for idempotency)
  await prisma.projectMember.deleteMany()
  await prisma.task.deleteMany()
  await prisma.project.deleteMany()
  await prisma.user.deleteMany()

  // Hash password for all users
  const hashedPassword = await hashUserPassword('password123')
  
  // Create sample users
  const user1 = await prisma.user.create({
    data: {
      name: 'علی محمدی',
      email: 'ali@example.com',
      passwordHash: hashedPassword,
      avatarUrl: null,
    },
  })

  const user2 = await prisma.user.create({
    data: {
      name: 'سارا احمدی',
      email: 'sarah@example.com',
      passwordHash: hashedPassword,
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    },
  })

  const user3 = await prisma.user.create({
    data: {
      name: 'محمد حسینی',
      email: 'mohammad@example.com',
      passwordHash: hashedPassword,
      avatarUrl: null,
    },
  })

  console.log('✅ Created 3 users')

  // Create sample projects
  const project1 = await prisma.project.create({
    data: {
      name: 'طراحی وب‌سایت شرکتی',
      description: 'بازطراحی وب‌سایت شرکت با طراحی جدید',
    },
  })

  const project2 = await prisma.project.create({
    data: {
      name: 'توسعه اپلیکیشن موبایل',
      description: 'ساخت اپلیکیشن موبایل برای سیستم مدیریت پروژه',
    },
  })

  console.log('✅ Created 2 projects')

  // Create project memberships
  await prisma.projectMember.create({
    data: {
      userId: user1.id,
      projectId: project1.id,
      role: ProjectRole.OWNER,
    },
  })

  await prisma.projectMember.create({
    data: {
      userId: user2.id,
      projectId: project1.id,
      role: ProjectRole.MEMBER,
    },
  })

  await prisma.projectMember.create({
    data: {
      userId: user1.id,
      projectId: project2.id,
      role: ProjectRole.OWNER,
    },
  })

  await prisma.projectMember.create({
    data: {
      userId: user3.id,
      projectId: project2.id,
      role: ProjectRole.MEMBER,
    },
  })

  console.log('✅ Created project memberships')

  const inThreeDays = new Date()
  inThreeDays.setDate(inThreeDays.getDate() + 3)

  const inFiveDays = new Date()
  inFiveDays.setDate(inFiveDays.getDate() + 5)

  // Create sample tasks for Project 1
  await prisma.task.create({
    data: {
      title: 'طراحی wireframe صفحه اصلی',
      description: 'طراحی اولیه wireframe برای صفحه اصلی وب‌سایت',
      status: TaskStatus.DONE,
      projectId: project1.id,
      assigneeId: user1.id,
    },
  })

  await prisma.task.create({
    data: {
      title: 'پیاده‌سازی فرم تماس',
      description: 'ساخت فرم تماس با ما با اعتبارسنجی',
      status: TaskStatus.IN_PROGRESS,
      projectId: project1.id,
      assigneeId: user2.id,
    },
  })

  await prisma.task.create({
    data: {
      title: 'بهینه‌سازی SEO',
      description: null,
      status: TaskStatus.TODO,
      projectId: project1.id,
      assigneeId: null,
    },
  })

  // Create sample tasks for Project 2
  await prisma.task.create({
    data: {
      title: 'طراحی معماری اپلیکیشن',
      description: 'طراحی معماری کامل اپلیکیشن موبایل',
      status: TaskStatus.DONE,
      projectId: project2.id,
      assigneeId: user1.id,
    },
  })

  await prisma.task.create({
    data: {
      title: 'پیاده‌سازی احراز هویت',
      description: 'سیستم لاگین و ثبت‌نام کاربران',
      status: TaskStatus.IN_PROGRESS,
      projectId: project2.id,
      assigneeId: user3.id,
      dueDate: inFiveDays,
    },
  })

  await prisma.task.create({
    data: {
      title: 'ساخت داشبورد',
      description: 'طراحی و پیاده‌سازی داشبورد اصلی اپلیکیشن',
      status: TaskStatus.TODO,
      projectId: project2.id,
      assigneeId: null,
    },
  })

  await prisma.task.create({
    data: {
      title: 'تست و رفع باگ',
      description: 'تست کامل اپلیکیشن و رفع مشکلات',
      status: TaskStatus.TODO,
      projectId: project2.id,
      assigneeId: user1.id,
      dueDate: inThreeDays,
    },
  })

  console.log('✅ Created 7 tasks with different statuses')

  // Print summary
  console.log('\n📊 Database Seeding Complete!')
  console.log('---')
  console.log(`Users: 3`)
  console.log(`Projects: 2`)
  console.log(`Project Members: 4`)
  console.log(`Tasks: 7 (TODO: 3, IN_PROGRESS: 2, DONE: 2)`)
  console.log('---')
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
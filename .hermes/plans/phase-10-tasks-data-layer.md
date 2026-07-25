# Phase 10 — Tasks Data Layer Specification

## Goal
پیاده‌سازی لایه داده تسک‌های متصل به پروژه شامل API و Vue Query composable؛ هرگونه UI کانبان یا کامپوننت جدید خارج از محدوده این فاز است.

## Access rules
- تمام endpointها نیازمند session معتبر هستند.
- کاربر فقط به تسک‌های پروژه‌ای دسترسی دارد که عضو آن است.
- assignee در صورت تعیین شدن باید عضو همان پروژه باشد.
- پروژه یا تسک خارج از دسترس کاربر با 404 پاسخ داده می‌شود تا وجود منابع افشا نشود.

## Shared validation
### Create task
- `projectId`: رشته غیرخالی.
- `title`: رشته trim‌شده، اجباری، حداکثر ۲۰۰ کاراکتر.
- وضعیت هنگام ایجاد همیشه `TODO` است و از ورودی دریافت نمی‌شود.

### Update task
- حداقل یکی از فیلدهای زیر باید ارسال شود:
  - `title`: رشته trim‌شده، اجباری و حداکثر ۲۰۰ کاراکتر.
  - `description`: رشته trim‌شده تا ۲۰۰۰ کاراکتر یا `null`.
  - `status`: یکی از `TODO`، `IN_PROGRESS` یا `DONE`.
  - `assigneeId`: شناسه کاربر یا `null` برای حذف مسئول.
  - `dueDate`: تاریخ ISO 8601 یا `null` برای حذف موعد.

## API contract

### `GET /api/projects/:id/tasks`
- لیست تمام تسک‌های پروژه را به ترتیب جدیدترین ایجاد برمی‌گرداند.
- خروجی: `{ tasks: Task[] }`.
- هر Task شامل `id`, `title`, `description`, `status`, `projectId`, `assignee`, `dueDate`, `createdAt`, `updatedAt` است.
- `assignee` یا `null` است یا شامل `id`, `name`, `email`, `avatarUrl`.
- تمام تاریخ‌ها به صورت ISO string برگردانده می‌شوند.

### `POST /api/tasks`
- body مطابق create schema است.
- تسک با وضعیت پیش‌فرض `TODO` ساخته می‌شود.
- پاسخ موفق 201 و `{ task: Task }` است.

### `PATCH /api/tasks/:id`
- body مطابق update schema است.
- فقط فیلدهای ارسال‌شده تغییر می‌کنند.
- پاسخ موفق `{ task: Task }` است.

### `DELETE /api/tasks/:id`
- تسک در صورت دسترسی کاربر حذف می‌شود.
- پاسخ موفق 204 است.

## Composable contract
- `useTasks(projectId)` یک projectId واکنش‌پذیر می‌پذیرد.
- `tasksQuery` لیست تسک‌های پروژه را fetch می‌کند.
- `createTask`، `updateTask` و `deleteTask` mutationها را ارائه می‌دهد.
- پس از mutation موفق، query تسک‌های همان پروژه و summary داشبورد invalidate می‌شوند.

## Validation
- `bun run build`
- `git diff --check`
- بازبینی scope برای اطمینان از عدم ایجاد UI یا کانبان.

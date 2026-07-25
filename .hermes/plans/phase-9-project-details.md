# Phase 9 — Project Details Specification

## Goal
نمایش اطلاعات کلی یک پروژه و مدیریت اعضای آن برای کاربران عضو پروژه؛ تسک‌ها و کانبان خارج از محدوده این فاز هستند.

## API contract

### `GET /api/projects/:id`
- نیازمند session معتبر و عضویت درخواست‌کننده در پروژه است.
- پروژه خارج از دسترس یا ناموجود با 404 پاسخ داده می‌شود.
- خروجی: `{ project: { id, name, description, role, createdAt, updatedAt, members } }`.
- هر عضو شامل `{ userId, name, email, avatarUrl, role, joinedAt }` است.

### `POST /api/projects/:id/members`
- نیازمند session معتبر و role=`OWNER` برای درخواست‌کننده است.
- body: `{ email: string }`؛ ایمیل trim و lowercase شده و باید معتبر باشد.
- کاربر ایمیل‌داده‌شده باید از قبل در سیستم وجود داشته باشد؛ در غیر این صورت 404.
- عضویت تکراری با 409 پاسخ داده می‌شود.
- عضو جدید با role=`MEMBER` ایجاد می‌شود.

### `DELETE /api/projects/:id/members/:userId`
- نیازمند session معتبر و role=`OWNER` برای درخواست‌کننده است.
- مالک پروژه قابل حذف نیست تا پروژه بدون مالک نماند؛ این درخواست با 400 پاسخ داده می‌شود.
- عضو ناموجود با 404 پاسخ داده می‌شود.
- پاسخ موفق 204 است.

## UI contract
- کارت‌های صفحه پروژه‌ها به `/projects/:id` لینک می‌شوند، بدون تغییر عملکرد منوی عملیات.
- صفحه جزئیات loading، error و داده کامل پروژه را نمایش می‌دهد.
- هدر شامل نام، توضیح و نقش کاربر فعلی است.
- بخش اعضا Avatar، نام، ایمیل و نقش هر عضو را نمایش می‌دهد.
- فقط OWNER دکمه افزودن عضو و حذف اعضای MEMBER را می‌بیند.
- Dialog افزودن عضو با VeeValidate + Zod و input ایمیل ساخته می‌شود.
- Vue Query برای fetch، add و remove استفاده می‌شود و پس از mutation کلید جزئیات پروژه invalidate می‌گردد.
- یک placeholder ساده «به‌زودی» برای تسک‌ها/کانبان نمایش داده می‌شود و هیچ API یا مدل تسکی در این فاز اضافه نمی‌شود.

## Validation
- `bun run build`
- `git diff --check`
- بازبینی scope برای اطمینان از عدم پیاده‌سازی تسک یا کانبان.

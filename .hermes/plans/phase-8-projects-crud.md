# Phase 8 — Projects CRUD Specification

## Goal
مدیریت کامل پروژه‌های کاربر احراز هویت‌شده در سطح CRUD؛ جزئیات اعضا و تسک‌ها خارج از محدوده این فاز و برای فاز ۹ باقی می‌ماند.

## API contract

- `GET /api/projects`
  - نیازمند session معتبر.
  - فقط پروژه‌هایی را برمی‌گرداند که کاربر از طریق `ProjectMember` عضو آن‌هاست.
  - خروجی: `{ projects: [{ id, name, description, createdAt, updatedAt, role }] }`.
- `POST /api/projects`
  - نیازمند session معتبر.
  - body: `{ name: string, description?: string | null }`.
  - نام الزامی و trim‌شده؛ طول نام ۱ تا ۱۰۰ کاراکتر؛ توضیح حداکثر ۱۰۰۰ کاراکتر.
  - ساخت پروژه و `ProjectMember` با role=`OWNER` در یک transaction.
- `PATCH /api/projects/:id`
  - نیازمند عضویت در پروژه؛ body همان فیلدهای قابل ویرایش است.
  - فقط `name` و `description` قابل تغییر هستند.
- `DELETE /api/projects/:id`
  - نیازمند عضویت با role=`OWNER`.
  - پروژه حذف می‌شود و خطای ۴۰۳ برای member عادی بازگردانده می‌شود.
  - پروژه ناموجود/غیرقابل دسترس با خطای ۴۰۴ پاسخ داده می‌شود.

خطاهای اعتبارسنجی ۴۰۰، احراز هویت 401، دسترسی 403، نبود منبع 404 و خطای داخلی 500 هستند.

## UI contract

- صفحه `app/pages/projects/index.vue` پروژه‌ها را با `UiCard` در grid نمایش می‌دهد.
- دکمه «پروژه جدید» یک `UiDialog` با فرم VeeValidate + Zod باز می‌کند.
- فرم ایجاد و ویرایش از schema مشترک استفاده می‌کند و خطاهای فیلد را نشان می‌دهد.
- منوی `UiDropdownMenu` هر کارت عملیات ویرایش و حذف را ارائه می‌دهد؛ حذف با `window.confirm` تأیید می‌شود.
- `@tanstack/vue-query` برای query و mutation استفاده می‌شود و بعد از هر mutation کلید `['projects']` invalidate می‌شود.
- loading، error و empty state باید قابل مشاهده باشند.

## Validation

- `bun run build`
- بازبینی `git diff --check`
- بررسی دستی contract فایل‌های API و `git status` پیش از commit.

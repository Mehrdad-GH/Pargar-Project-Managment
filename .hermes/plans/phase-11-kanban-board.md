# Phase 11 — Kanban Board Specification

## Goal
نمایش تسک‌های هر پروژه در یک کانبان واکنش‌گرا با سه ستون ثابت و امکان تغییر وضعیت تسک از طریق drag & drop؛ ایجاد و ویرایش جزئیات کامل تسک خارج از محدوده این فاز است.

## Components

### `KanbanBoard.vue`
- ورودی `projectId: string` را دریافت می‌کند.
- داده‌ها و mutation ویرایش را از `useTasks(projectId)` می‌گیرد.
- سه ستون ثابت `TODO`، `IN_PROGRESS` و `DONE` را نمایش می‌دهد.
- تسک‌ها را بر اساس status گروه‌بندی می‌کند و وضعیت loading، error و empty را پوشش می‌دهد.
- بعد از drop بین ستون‌ها، `updateTask` را با status مقصد فراخوانی می‌کند.
- در صورت خطای mutation، وضعیت محلی را به داده سرور برمی‌گرداند و پیام خطا نمایش می‌دهد.

### `KanbanColumn.vue`
- عنوان، رنگ وضعیت، تعداد تسک و لیست کارت‌ها را نمایش می‌دهد.
- با `vue-draggable-plus` و group مشترک، جابه‌جایی بین ستون‌ها را فعال می‌کند.
- drop بین ستون‌ها را با task و status مقصد به parent اعلام می‌کند.
- مرتب‌سازی درون یک ستون صرفاً نمایشی است و چون مدل order ندارد، API صدا زده نمی‌شود.

### `TaskCard.vue`
- عنوان تسک و avatar مسئول را نمایش می‌دهد.
- برای مسئول بدون تصویر، حروف اول نام و برای تسک بدون مسئول، حالت بدون مسئول نمایش داده می‌شود.
- deadline فقط وقتی گذشته یا حداکثر تا ۷ روز آینده باشد نمایش داده می‌شود.
- deadline گذشته با danger و deadline نزدیک با warning نمایش داده می‌شود.
- کارت فقط draggable است و در این فاز modal یا اکشن ویرایش ندارد.

## Drag and drop
- هر سه ستون از group مشترک `kanban-tasks` استفاده می‌کنند.
- انتقال به ستون جدید بلافاصله در UI منعکس می‌شود.
- mutation فاز ۱۰ با payload `{ status }` اجرا می‌شود.
- هنگام mutation، drag جدید غیرفعال می‌شود تا تغییرات هم‌زمان ایجاد نشود.

## Project integration
- placeholder «به‌زودی» در `app/pages/projects/[id].vue` حذف می‌شود.
- به‌جای آن `<KanbanBoard :project-id="projectId" />` نمایش داده می‌شود.
- هیچ modal ایجاد/ویرایش تسک در این فاز اضافه نمی‌شود.

## Validation
- structural checks برای وجود سه component، سه status ثابت، draggable و page integration.
- `bunx eslint` روی فایل‌های تغییرکرده.
- `bun run build`.
- `git diff --check` و بررسی scope.

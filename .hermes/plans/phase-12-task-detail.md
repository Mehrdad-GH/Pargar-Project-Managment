# Phase 12 — Task Detail Specification

## Goal
با کلیک روی هر کارت کانبان، Dialog جزئیات کامل تسک باز شود و کاربر بتواند فیلدهای قابل ویرایش را ذخیره یا تسک را حذف کند. کامنت و پیوست خارج از scope این فاز هستند.

## TaskDetailDialog
- فایل: `app/components/modules/tasks/TaskDetailDialog.vue`
- props: `open`, `task`, `members` و `isSaving`/mutation state در صورت نیاز.
- فرم با VeeValidate و Zod شامل عنوان، توضیح، وضعیت، assignee و date input ساده برای deadline.
- assignee از اعضای همان پروژه انتخاب می‌شود و گزینه بدون مسئول دارد.
- تاریخ خالی به `null` و تاریخ انتخاب‌شده به ISO string قابل قبول برای API تبدیل می‌شود.
- submit با mutation `PATCH /api/tasks/:id` انجام می‌شود.
- خطای validation/API داخل Dialog نمایش داده می‌شود.
- حذف تسک با `window.confirm` ساده انجام می‌شود و سپس mutation DELETE فراخوانی می‌گردد.
- پس از ذخیره یا حذف، Dialog بسته و event مناسب به parent emit می‌شود.

## Kanban integration
- TaskCard کلیک‌پذیر می‌شود و task را به parent گزارش می‌دهد.
- KanbanBoard جزئیات پروژه و اعضا را از `useProjectDetails` دریافت می‌کند.
- Dialog با task انتخاب‌شده باز می‌شود.
- mutationهای update/delete از `useTasks` به Dialog داده می‌شوند.
- drag handle/drag behavior حفظ می‌شود و کلیک روی کارت در حین drag نباید Dialog را باز کند.

## Scope exclusions
- کامنت، پیوست و upload فایل ساخته نمی‌شوند.
- API جدید ساخته نمی‌شود؛ فقط mutationهای Phase 10 استفاده می‌شوند.

## Validation
- structural checks برای فرم، Zod، VeeValidate، Select، Textarea، date input و delete confirm.
- ESLint فایل‌های تغییرکرده.
- `bun run build`.
- `git diff --check` و scope review.

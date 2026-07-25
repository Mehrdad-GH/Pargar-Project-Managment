# Phase 16 — Search & Filter

## Goal
افزودن جست‌وجوی ساده پروژه‌ها و فیلتر client-side تسک‌های کانبان بر اساس مسئول، بدون تغییر API یا اضافه‌کردن قابلیت full-text server-side.

## Scope
- افزودن Input جست‌وجو در بالای `app/pages/projects/index.vue`.
- فیلتر پروژه‌ها بر اساس نام، بدون حساسیت به بزرگی/کوچکی حروف و با trim ورودی.
- نمایش EmptyState مناسب وقتی پروژه وجود دارد اما نتیجه جست‌وجو خالی است.
- افزودن Select مسئول در `KanbanBoard` با گزینه «همه مسئولان»، «بدون مسئول» و اعضای پروژه.
- ترکیب فیلتر assignee با toggle «فقط تسک‌های من»: هر دو شرط باید هم‌زمان برقرار باشند.
- حفظ فیلترها در کلاینت و عدم تغییر `useTasks`، endpointها یا schema.
- مرتب‌سازی اعضای Select بر اساس نام برای تجربه پایدار.

## Explicit exclusions
- جست‌وجوی full-text، endpoint جدید، query parameter یا Elasticsearch.
- فیلتر سروری یا persistence فیلترها.
- تغییر drag/drop، assignment workflow یا permissions.

## Acceptance criteria
1. Input جست‌وجو بالای صفحه پروژه‌ها قرار دارد و با نام پروژه فیلتر client-side انجام می‌دهد.
2. جست‌وجوی خالی تمام پروژه‌ها را نشان می‌دهد و جست‌وجوی بدون نتیجه EmptyState مشخص دارد.
3. Select مسئول در کانبان اعضای پروژه را نشان می‌دهد و گزینه reset به «همه مسئولان» دارد.
4. انتخاب یک عضو فقط تسک‌های همان `assignee.id` را نشان می‌دهد؛ «بدون مسئول» نیز کار می‌کند.
5. انتخاب Select مسئول و «فقط تسک‌های من» به‌صورت AND اعمال می‌شوند.
6. شمارنده، ستون‌ها و EmptyState از تسک‌های visible تبعیت می‌کنند.
7. تست‌های unit، lint، build و diff check موفق هستند.

# Phase 14 — Dashboard Analytics

## Goal
تکمیل داشبورد فاز ۷ با نمودارهای واقعی ApexCharts برای وضعیت تسک‌ها و روند تکمیل هفت‌روزه.

## Scope
- گسترش `GET /api/dashboard/summary` با `taskStatusBreakdown` شامل تعداد تسک‌های کاربر در وضعیت‌های `TODO`، `IN_PROGRESS` و `DONE`.
- افزودن `completionTrend` با هفت نقطه روزانه، از شش روز قبل تا امروز؛ هر نقطه تعداد تسک‌های `DONE` شده/به‌روزشده در همان روز را نشان می‌دهد.
- حفظ آمار و فهرست تسک‌های اخیر موجود.
- ساخت `DonutChart` و `LineChart` با `vue3-apexcharts` و تنظیمات dark-only، پس‌زمینه شفاف، متن روشن و رنگ‌های توکن design system.
- نمایش نمودارها کنار ویجت‌های عددی در `app/pages/index.vue`.

## تصمیم‌های داده‌ای
- تمام analytics مانند ویجت‌های فعلی بر اساس تسک‌های assign شده به کاربر session هستند.
- روند تکمیل با `status = DONE` و `updatedAt` در هفت روز اخیر محاسبه می‌شود؛ داده برای روزهای بدون تکمیل نیز صفر دارد.
- هیچ API جدیدی اضافه نمی‌شود و فیلتر/محاسبه به کلاینت منتقل نمی‌شود.

## Explicit exclusions
- فیلتر زمانی تعاملی، export و drill-down.
- تغییر schema یا migration.
- جایگزینی ویجت‌های عددی؛ نمودارها آن‌ها را تکمیل می‌کنند.

## Acceptance criteria
1. API در پاسخ summary وضعیت سه‌گانه و روند هفت‌روزه کامل و مرتب برمی‌گرداند.
2. DonutChart سه بخش وضعیت را با رنگ‌های primary/warning/success نمایش می‌دهد.
3. LineChart روند هفت‌روزه را با خط success نمایش می‌دهد.
4. هر دو نمودار در dark theme، با background شفاف و متن روشن رندر می‌شوند.
5. loading/error فعلی داشبورد حفظ می‌شود و نمودارها در نبود داده نیز خراب نمی‌شوند.
6. تست، ESLint، build و diff check موفق هستند.

# Phase 17 — Settings

## Goal
تکمیل آخرین فاز MVP با صفحه تنظیمات برای ویرایش پروفایل و تغییر امن رمز عبور کاربر لاگین‌شده.

## Scope
- ساخت `server/api/users/me.patch.ts` با احراز هویت session.
- پشتیبانی endpoint از دو عملیات مستقل در یک payload:
  - ویرایش `name` و `avatarUrl`.
  - تغییر رمز با `currentPassword` و `newPassword`.
- اعتبارسنجی Zod سمت سرور؛ نام الزامی و حداکثر ۱۰۰ کاراکتر، avatar URL معتبر یا null، رمز جدید حداقل ۸ کاراکتر.
- الزام حضور هم‌زمان رمز فعلی و جدید و رد رمز فعلی نادرست با status 400.
- استفاده از `verifyUserPassword` و `hashUserPassword` مبتنی بر bcrypt فاز ۵.
- به‌روزرسانی session پس از ویرایش پروفایل تا Topbar/Sidebar و سایر مصرف‌کننده‌ها اطلاعات تازه ببینند.
- جایگزینی placeholder `app/pages/settings.vue` با دو فرم VeeValidate + Zod:
  - فرم پروفایل شامل نام، ایمیل readonly، URL آواتار و preview/fallback.
  - فرم تغییر رمز شامل رمز فعلی و رمز جدید.
- loading state روی دکمه‌ها، خطای inline و Toast موفقیت فاز ۱۵.

## Security decisions
- endpoint فقط user ID داخل session را ویرایش می‌کند.
- `passwordHash` هرگز در response یا session برگردانده نمی‌شود.
- تغییر رمز فقط پس از verify رمز فعلی انجام می‌شود.
- فرم‌ها autocomplete مناسب (`current-password` و `new-password`) دارند.

## Explicit exclusions
- آپلود فایل آواتار؛ فقط URL ذخیره می‌شود.
- ویرایش ایمیل، reset password ایمیلی، 2FA یا مدیریت sessionها.
- endpoint جداگانه برای رمز عبور یا تغییر schema/migration.

## Acceptance criteria
1. کاربر لاگین‌شده می‌تواند نام و avatar URL خود را ذخیره کند و session تازه شود.
2. URL خالی به null تبدیل می‌شود و URL نامعتبر در کلاینت و سرور رد می‌شود.
3. تغییر رمز با رمز فعلی صحیح انجام و با رمز نادرست رد می‌شود.
4. رمز جدید با bcrypt موجود hash می‌شود و plaintext ذخیره یا log نمی‌شود.
5. هر دو فرم validation، loading، error و Toast موفقیت دارند.
6. تست‌ها، ESLint، build و diff/security check موفق هستند.

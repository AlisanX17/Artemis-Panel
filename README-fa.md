# پنل Artemis

پنل مدیریت پروکسی بر پایه [PasarGuard 5.6.0](https://github.com/PasarGuard/panel) با مجوز AGPL-3.0.

[English](README.md)

## قابلیت‌های اضافه‌شده

- **نام و ترتیب Host برای هر ادمین:** فقط روی نمای همان ادمین و اشتراک کاربران خودش اعمال می‌شود و Host اصلی تغییر نمی‌کند.
- **مدیریت Host فقط برای مالک:** ساخت، ویرایش و حذف Host تنها در اختیار Owner است.
- **افزودن Inbound با Paste:** در صفحه Cores، ساختار JSON، تگ تکراری و تداخل پورت پیش از ذخیره بررسی می‌شود.
- هویت بصری، تم و آیکون‌های تازه.

## نصب با Docker

از اسکریپت نصب یا ایمیج PasarGuard استفاده نکنید؛ آن‌ها Artemis را نصب نمی‌کنند.

```bash
git clone https://github.com/AlisanX17/Artemis-Panel.git
cd Artemis-Panel
cp .env.example .env    # سپس ویرایش کنید
(cd dashboard && bun install)
./build_dashboard.sh    # به bun و Node.js 22.18+ نیاز دارد
docker compose up -d --build
```

## ارتقا از PasarGuard 5.6.0

۱. پنل را متوقف کنید و از دیتابیس و `/var/lib/pasarguard` بکاپ بگیرید.
۲. فایل `.env` را نگه دارید و با این کد دوباره بسازید.
۳. Migration هنگام اجرا انجام می‌شود و فقط جدول `admin_host_preferences` را اضافه می‌کند.

برای بازگشت، با کد Artemis دستور `alembic downgrade 1a2b3c4d5e6f` را اجرا کنید.

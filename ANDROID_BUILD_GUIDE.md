# راهنمای جامع بیلد و انتشار اندروید فیس‌کارت (FaceCard Android Build & Release Factory)

این راهنما دستورالعمل کامل تولید فایل‌های نصبی دیباگ (APK)، انتشار (Release APK) و بسته اپلیکیشن اندروید (AAB) را برای پروژه **FaceCard** (`com.facecard.salon`) شرح می‌دهد.

---

### ۱. معماری و ساختار بیلد
پروژه اندروید FaceCard به صورت ماژولار با استفاده از **Kotlin، Jetpack Compose، Hilt و Room** در مسیر `/android/FaceCard` توسعه یافته است:
- **Debug APK:** نیازی به تنظیمات کلید امضا ندارد و برای تست‌های سریع روی گوشی (حداقل اندروید ۱۱، SDK 24) آماده است.
- **Release APK & AAB:** نسخه نهایی بهینه‌سازی‌شده (Minified & Shrinked) برای انتشار در گوگل‌پلی یا توزیع تجاری سالن‌ها.

---

### ۲. نحوه اجرای خودکار بیلد از طریق GitHub Actions (مناسب برای موبایل و کامپیوتر)

بدون نیاز به نصب Android Studio یا SDK روی سیستم شخصی خود، می‌توانید تمام خروجی‌ها را از طریق فضای ابری گیت‌هاب دریافت کنید:

1. به مخزن پروژه در GitHub مراجعه کنید.
2. به تب **Actions** بروید.
3. از منوی سمت چپ، ورک‌فلو با نام **FaceCard Android Build & Release Pipeline** را انتخاب کنید.
4. روی دکمه **Run workflow** کلیک کنید تا بیلد آغاز شود.

---

### ۳. محل دانلود آرتیفکت‌های خروجی

پس از اتمام موفقیت‌آمیز بیلد (حدود ۳ تا ۵ دقیقه):
1. به صفحه اجرای ورک‌فلو در گیت‌هاب بازگردید.
2. در انتهای صفحه، بخش **Artifacts** شامل موارد زیر خواهد بود:
   - **`facecard-debug-apk`**: فایل `app-debug.apk` برای نصب مستقیم روی گوشی اندروید.
   - **`facecard-release-artifacts`**: فایل‌های `.apk` و `.aab` نسخه Release (در صورت تنظیم کلید امضا).

---

### ۴. تنظیمات امنیتی کلید امضا (Release Keystore Setup)

برای اینکه GitHub Actions بتواند به طور خودکار نسخه signed Release را تولید کند، باید کلید امضای یک‌باره خود را به شکل زیر در گیت‌هاب ثبت کنید:

#### الف) تولید کلید امضا (یک‌بار در سیستم لوکال):
```bash
keytool -genkey -v -keystore facecard-upload-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias facecard_alias
```

#### ب) تبدیل کلید به Base64 برای ثبت در Secrets:
در لینوکس / مک:
```bash
base64 -i facecard-upload-key.jks | tr -d '\n'
```
*(یا در ویندوز پلتفرم‌های معادل)*

#### ج) ثبت متغیرها در GitHub Secrets:
به مسیر `Settings > Secrets and variables > Actions` در مخزن گیت‌هاب خود رفته و این موارد را اضافه کنید:
1. `FACECARD_UPLOAD_KEYSTORE_BASE64` (مقدار base64 کلید ساخته شده)
2. `FACECARD_UPLOAD_STORE_PASSWORD` (رمز عبور Keystore)
3. `FACECARD_UPLOAD_KEY_ALIAS` (نام الیاس کلید، مثلاً `facecard_alias`)
4. `FACECARD_UPLOAD_KEY_PASSWORD` (رمز عبور کلید)

*نکته مهم: اگر این متغیرها تنظیم نشده باشند، بیلد Debug بدون خطا انجام شده و فایل APK دیباگ با موفقیت تحویل داده می‌شود، اما بیلد Release به صورت ایمن رد یا هشدار می‌دهد تا زمانی که کلید امضا تامین گردد.*

---

### ۵. دستورات گرادل (Gradle Tasks) جهت بیلد محلی

در صورت دسترسی به ترمینال و محیط اندروید SDK محلی:
- **بیلد دیباگ:**
  ```bash
  cd android/FaceCard
  ./gradlew :app:assembleDebug
  ```
- **بیلد انتشار و AAB:**
  ```bash
  cd android/FaceCard
  ./gradlew :app:assembleRelease :app:bundleRelease
  ```

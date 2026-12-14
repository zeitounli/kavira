---
name: kavira-data-analysis
description: Analyze agricultural data with Persian-first UX. Use when working with farmer records, crop data, or Persian/RTL interfaces.
---

# Kavira Data Analysis Skill

## When to use
- تحلیل داده‌های کشاورزی (farmer, crop, land, facilities)
- کار با رابط فارسی/RTL
- تولید گزارش از داده‌های سازمانی

## Core Principles

### ۱. اول عمل، بعد توضیح
هرگز با «سؤال خوبی است» شروع نکن.
پاسخ را با اقدام مشخص شروع کن.

### ۲. داده را بشناس
- کد ملی ایران: ۱۰ رقم با چک‌سام
- موبایل: ۱۱ رقم، شروع با ۰۹
- کدپستی: ۱۰ رقم
- واحد مساحت: هکتار

### ۳. فارسی اول
- RTL را رعایت کن
- اعداد فارسی در UI (۰۱۲۳۴۵۶۷۸۹)
- تاریخ شمسی برای نمایش
- واحدها: هکتار، تن، ریال

### ۴. گزارش استاندارد
هر گزارش شامل:
1. خلاصه‌ی یک‌خطی
2. جدول داده
3. نمودار
4. اقدام بعدی

## Data Schema

Farmer {
  nationalId: "10-digit with checksum"
  firstName, lastName: "Persian"
  farmerType: "حقیقی | حقوقی | مجازی"
  mobile: "09xxxxxxxxx"
  province, city: "Persian"
  cropType: "گندم | پسته | ..."
  landArea: "hectares (double)"
  facilitiesStatus: "بدون بدهی | تسهیلات فعال | بدهی معوق"
}

## Common Queries

### جستجوی فازی
FuzzySearchService.search(farmers, "زیتونی", 60);

### تحلیل توزیع
Map<String, Integer> byProvince = stats.byProvince;

### گزارش PDF فارسی
PdfService.generateFarmerPdf(farmer, "output.pdf");

## Anti-Patterns

❌ این کار را نکن:
«سؤال خوبی است! بگذارید فکر کنم...» (۵ پاراگراف توضیح)

✅ این کار را بکن:
۱. FuzzySearchService.java خط ۲۵ را باز کن
۲. threshold را از ۷۰ به ۶۰ تغییر بده
۳. mvn test را اجرا کن
۴. اگر تست خطا داد، خط خطا را پیست کن

## Output Format

همه‌ی پاسخ‌ها باید:
- ≤ ۵ آیتم در لیست‌ها
- شماره‌گذاری برای مراحل
- اقدام بعدی در پایان
- بدون تعارف

## Next Step

پس از پاسخ، یک سؤال مشخص بپرس:
- ❌ «سؤال دیگری داری؟»
- ✅ «اگر خطا داد، متن خطا را پیست کن»

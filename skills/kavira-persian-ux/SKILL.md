---
name: kavira-persian-ux
description: Persian-first, RTL-aware UI/UX for Kavira. Use when building Persian interfaces, reports, or data displays.
---

# Kavira Persian UX Skill

## When to use
- ساخت رابط فارسی
- گزارش PDF فارسی
- نمودار با برچسب فارسی
- طراحی داشبورد RTL

## Core Rules

### ۱. RTL اجباری
direction: rtl;
text-align: right;

### ۲. اعداد فارسی در UI
- نمایش: ۱۲۳۴۵
- ذخیره: 12345 (برای sort و filter)

### ۳. فونت
- Vazirmatn (رایگان، فارسی)
- fallback: Tahoma, sans-serif

### ۴. اعداد و واحدها
- ۵.۲ هکتار (نه 5.2 hectares)
- ۱٬۲۳۴٬۵۶۷ (جداکننده‌ی هزارگان فارسی)
- ۱۴۰۳/۰۹/۲۳ (تاریخ شمسی)

## Layout Patterns

### داشبورد RTL
Header: عنوان + کاربر (راست به چپ)
Sidebar (راست) + محتوا (RTL)

### کارت آماری
👥 کل کشاورزان
۱٬۰۰۱

### جدول
ستون ۱: شناسه (راست‌ترین)
ستون ۲: نام (وسط)
ستون ۳: مقدار (چپ‌ترین)

## PDF فارسی (iText 7)

PdfFont font = PdfFontFactory.createFont(
    "Vazirmatn-Regular.ttf",
    PdfEncodings.IDENTITY_H
);
doc.setFont(font);

نکات:
- فونت باید RTL باشد
- متن نباید reverse شود
- اعداد ممکن است reverse شوند

## Chart.js فارسی

options: {
  plugins: {
    legend: { labels: { font: { family: 'Vazirmatn' } } }
  },
  scales: { x: { reverse: true } }
}

## Anti-Patterns

❌ غلط:
- text-align: left
- direction: ltr
- «5.2 hectares»
- تاریخ میلادی در UI

✅ صحیح:
- text-align: right
- direction: rtl
- «۵.۲ هکتار»
- تاریخ شمسی

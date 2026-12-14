---
name: kavira-report-generator
description: Generate professional reports (PDF, Excel, HTML) from Kavira data. Persian-first.
---

# Kavira Report Generator Skill

## When to use
- گزارش PDF فارسی
- خروجی Excel
- داشبورد HTML
- گزارش سازمانی

## Report Types

### ۱. گزارش تک‌پرونده (PDF)
PdfService.generateFarmerPdf(farmer, "farmer-6249621393.pdf");

شامل: هدر رنگی + جدول ۱۳ ردیفی + فوتر با تاریخ

### ۲. گزارش گروهی (PDF)
PdfService.generateBulkPdf(farmers, "report.pdf");

### ۳. خروجی Excel
ExcelService.export(farmers, "farmers.xlsx");

### ۴. داشبورد HTML
HtmlGenerator.generate(Path.of("docs/index.html"));

شامل: ۵ کارت آماری + ۴ نمودار Chart.js + جدول ۵۰ پرونده

## Report Standards

هر گزارش باید داشته باشد:
1. عنوان
2. تاریخ
3. خلاصه
4. جدول/نمودار
5. پانویس

## Naming Convention

{type}-{scope}-{date}.{ext}

مثال:
farmer-6249621393-1403-09-23.pdf
bulk-tehran-1403-09-23.xlsx
dashboard-1403-09-23.html

## Anti-Patterns

❌ غلط:
- گزارش بدون تاریخ
- فونت پیش‌فرض (Arial)
- اعداد انگلیسی در PDF فارسی
- جدول بدون هدر

✅ صحیح:
- تاریخ شمسی
- Vazirmatn
- اعداد فارسی
- هدر رنگی + فوتر

package com.kavira.util;

import java.text.NumberFormat;
import java.util.Locale;

/**
 * فرمت‌کننده‌ی اعداد، واحدها و مقادیر فارسی.
 */
public final class PersianFormatter {

    private PersianFormatter() {}

    /**
     * جداکننده‌ی هزارگان فارسی.
     * 1234567 → "۱٬۲۳۴٬۵۶۷"
     */
    public static String formatHezar(long number) {
        NumberFormat nf = NumberFormat.getInstance(new Locale("fa", "IR"));
        String formatted = nf.format(number);
        return PersianDigits.toPersian(formatted.replace(",", "٬"));
    }

    public static String formatHezar(double number) {
        return formatHezar(Math.round(number));
    }

    /**
     * نمایش مساحت با واحد هکتار.
     * 5.2 → "۵٫۲ هکتار"
     */
    public static String formatArea(double hectares) {
        String num = PersianDigits.toPersian(
                String.format("%.1f", hectares).replace(".", "٫")
        );
        return num + " هکتار";
    }

    /**
     * نمایش مبلغ ریال.
     */
    public static String formatRial(long amount) {
        return formatHezar(amount) + " ریال";
    }
}

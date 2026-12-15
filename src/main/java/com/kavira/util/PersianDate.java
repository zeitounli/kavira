package com.kavira.util;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;

/**
 * تبدیل تاریخ میلادی به شمسی (Jalali).
 */
public final class PersianDate {

    private PersianDate() {}

    /**
     * تبدیل Instant به شمسی (با منطقه‌ی زمانی سیستم).
     */
    public static String toShamsi(Instant instant) {
        if (instant == null) return "—";
        return toShamsi(LocalDateTime.ofInstant(instant, ZoneId.systemDefault()));
    }

    /**
     * تبدیل LocalDate میلادی به شمسی.
     */
    public static String toShamsi(LocalDate gregorian) {
        if (gregorian == null) return "—";
        int[] shamsi = gregorianToShamsi(
                gregorian.getYear(),
                gregorian.getMonthValue(),
                gregorian.getDayOfMonth()
        );
        String dateStr = String.format("%04d/%02d/%02d", shamsi[0], shamsi[1], shamsi[2]);
        return PersianDigits.toPersian(dateStr);
    }

    /**
     * تبدیل LocalDateTime میلادی به شمسی.
     */
    public static String toShamsi(LocalDateTime gregorian) {
        if (gregorian == null) return "—";
        return toShamsi(gregorian.toLocalDate());
    }

    /**
     * الگوریتم تبدیل میلادی به شمسی.
     */
    private static int[] gregorianToShamsi(int gy, int gm, int gd) {
        int[] gDaysInMonth = {0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334};
        int gy2 = (gm > 2) ? (gy + 1) : gy;
        int days = 355666 + (365 * gy)
                + ((gy2 + 3) / 4)
                - ((gy2 + 99) / 100)
                + ((gy2 + 399) / 400)
                + gd + gDaysInMonth[gm - 1];

        int jy = -1595 + (33 * (days / 12053));
        days %= 12053;
        jy += 4 * (days / 1461);
        days %= 1461;
        if (days > 365) {
            jy += (days - 1) / 365;
            days = (days - 1) % 365;
        }

        int jm, jd;
        if (days < 186) {
            jm = 1 + (days / 31);
            jd = 1 + (days % 31);
        } else {
            jm = 7 + ((days - 186) / 30);
            jd = 1 + ((days - 186) % 30);
        }
        return new int[]{jy, jm, jd};
    }
}

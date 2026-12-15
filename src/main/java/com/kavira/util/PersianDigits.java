package com.kavira.util;

/**
 * تبدیل اعداد انگلیسی به فارسی و برعکس.
 */
public final class PersianDigits {

    private static final char[] PERSIAN = {'۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'};

    private PersianDigits() {}

    /**
     * تبدیل اعداد انگلیسی به فارسی.
     * "12345" → "۱۲۳۴۵"
     */
    public static String toPersian(String input) {
        if (input == null) return "";
        StringBuilder sb = new StringBuilder(input.length());
        for (char c : input.toCharArray()) {
            if (c >= '0' && c <= '9') {
                sb.append(PERSIAN[c - '0']);
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    /**
     * تبدیل اعداد فارسی به انگلیسی.
     * "۱۲۳۴۵" → "12345"
     */
    public static String toEnglish(String input) {
        if (input == null) return "";
        StringBuilder sb = new StringBuilder(input.length());
        for (char c : input.toCharArray()) {
            int idx = indexOfPersian(c);
            if (idx >= 0) {
                sb.append((char) ('0' + idx));
            } else {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    private static int indexOfPersian(char c) {
        for (int i = 0; i < PERSIAN.length; i++) {
            if (PERSIAN[i] == c) return i;
        }
        return -1;
    }
}

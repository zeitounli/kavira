package com.kavira.model;

import java.time.Instant;

/**
 * یک پیام در گفتگوی Kavira Chat Room.
 *
 * @param id        شناسه‌ی دیتابیس (۰ برای پیام ذخیره‌نشده)
 * @param role      "user" یا "assistant"
 * @param content   متن پیام
 * @param createdAt زمان ایجاد (UTC)
 */
public record ChatMessage(long id, String role, String content, Instant createdAt) {

    public static final String ROLE_USER = "user";
    public static final String ROLE_ASSISTANT = "assistant";

    public static ChatMessage user(String content) {
        return new ChatMessage(0, ROLE_USER, content, Instant.now());
    }

    public static ChatMessage assistant(String content) {
        return new ChatMessage(0, ROLE_ASSISTANT, content, Instant.now());
    }

    public boolean isUser() {
        return ROLE_USER.equals(role);
    }

    public ChatMessage withId(long newId) {
        return new ChatMessage(newId, role, content, createdAt);
    }
}

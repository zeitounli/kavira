package com.kavira.service;

import com.kavira.data.ChatRepository;
import com.kavira.model.ChatMessage;

import java.util.List;

/**
 * سرویس گفتگو: پیام کاربر را ذخیره می‌کند، به AI می‌فرستد، پاسخ را ذخیره می‌کند.
 */
public class ChatService {

    private final ChatRepository repo;
    private final AiService ai;

    public ChatService(AiService ai) {
        this(ai, new ChatRepository());
    }

    public ChatService(AiService ai, ChatRepository repo) {
        this.ai = ai;
        this.repo = repo;
    }

    /** ارسال پیام کاربر، دریافت پاسخ AI، ذخیره‌ی هر دو. */
    public ChatMessage send(String userText) throws Exception {
        repo.save(ChatMessage.user(userText));
        String answer = ai.ask(userText);
        ChatMessage aiMsg = repo.save(ChatMessage.assistant(answer));
        return aiMsg;
    }

    public List<ChatMessage> history() {
        return repo.findAll();
    }

    public List<ChatMessage> search(String query) {
        return repo.search(query);
    }

    public void clearHistory() {
        repo.deleteAll();
    }
}

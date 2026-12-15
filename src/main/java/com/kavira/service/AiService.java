package com.kavira.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/**
 * سرویس اتصال به مدل‌های زبانی از طریق API سازگار با OpenAI (NVIDIA).
 * از Nemotron 3 Ultra و Qwen پشتیبانی می‌کند.
 */
public class AiService {

    public enum Model {
        NEMOTRON("nvidia/nemotron-3-ultra-550b-a55b",
                 "https://integrate.api.nvidia.com/v1/chat/completions"),
        QWEN("qwen/qwen3.5-235b-a22b",
             "https://integrate.api.nvidia.com/v1/chat/completions");

        public final String id;
        public final String url;

        Model(String id, String url) {
            this.id = id;
            this.url = url;
        }
    }

    private final HttpClient client;
    private final String apiKey;
    private final Model model;

    public AiService(String apiKey) {
        this(apiKey, Model.QWEN);
    }

    public AiService(String apiKey, Model model) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalArgumentException("NVIDIA_API_KEY تنظیم نشده است");
        }
        this.apiKey = apiKey;
        this.model = model;
        this.client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(30))
                .build();
    }

    public String ask(String question) throws Exception {
        return ask(question,
                "You are a helpful assistant for Kavira, a Persian enterprise intelligence platform. " +
                "Respond in Persian.");
    }

    public String ask(String question, String systemPrompt) throws Exception {
        String jsonBody = buildBody(question, systemPrompt);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(model.url))
                .header("Authorization", "Bearer " + apiKey)
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(120))
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new RuntimeException("خطا در API (" + response.statusCode() + "): " + response.body());
        }
        return extractContent(response.body());
    }

    private String buildBody(String question, String systemPrompt) {
        return """
            {
              "model": "%s",
              "messages": [
                {"role": "system", "content": "%s"},
                {"role": "user", "content": "%s"}
              ],
              "max_tokens": 2048,
              "temperature": 0.7
            }
            """.formatted(model.id, escapeJson(systemPrompt), escapeJson(question));
    }

    private String escapeJson(String text) {
        StringBuilder sb = new StringBuilder(text.length() + 16);
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            switch (c) {
                case '\\' -> sb.append("\\\\");
                case '"'  -> sb.append("\\\"");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default   -> sb.append(c);
            }
        }
        return sb.toString();
    }

    private String extractContent(String json) {
        int contentKey = json.indexOf("\"content\":");
        if (contentKey < 0) return json;
        int quoteStart = json.indexOf('"', contentKey + 10);
        if (quoteStart < 0) return json;
        StringBuilder out = new StringBuilder();
        for (int i = quoteStart + 1; i < json.length(); i++) {
            char c = json.charAt(i);
            if (c == '\\' && i + 1 < json.length()) {
                char next = json.charAt(++i);
                switch (next) {
                    case 'n' -> out.append('\n');
                    case 'r' -> out.append('\r');
                    case 't' -> out.append('\t');
                    case '"' -> out.append('"');
                    case '\\' -> out.append('\\');
                    default -> out.append(next);
                }
            } else if (c == '"') {
                break;
            } else {
                out.append(c);
            }
        }
        return out.toString();
    }
            }

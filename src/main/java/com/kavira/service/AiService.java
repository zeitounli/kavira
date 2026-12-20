package com.kavira.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/**
 * سرویس اتصال به مدل‌های زبانی از طریق API سازگار با OpenAI.
 * پیش‌فرض: Groq با مدل openai/gpt-oss-120b (سازگار با کلید GROQ_API_KEY).
 */
public class AiService {

    public enum Provider {
        GROQ("openai/gpt-oss-120b",
             "https://api.groq.com/openai/v1/chat/completions",
             "GROQ_API_KEY"),
        NEMOTRON("nvidia/nemotron-3-ultra-550b-a55b",
                 "https://integrate.api.nvidia.com/v1/chat/completions",
                 "NVIDIA_API_KEY");

        public final String defaultModel;
        public final String url;
        public final String envKey;

        Provider(String defaultModel, String url, String envKey) {
            this.defaultModel = defaultModel;
            this.url = url;
            this.envKey = envKey;
        }
    }

    private final HttpClient client;
    private final String apiKey;
    private final Provider provider;
    private final String model;

    public AiService(String apiKey) {
        this(apiKey, Provider.GROQ);
    }

    public AiService(String apiKey, Provider provider) {
        this(apiKey, provider, provider.defaultModel);
    }

    public AiService(String apiKey, Provider provider, String model) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalArgumentException(provider.envKey + " تنظیم نشده است");
        }
        this.apiKey = apiKey;
        this.provider = provider;
        this.model = model;
        this.client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(30))
                .build();
    }

    /**
     * ساخت خودکار از متغیر محیطی: اول GROQ_API_KEY را چک می‌کند، بعد NVIDIA_API_KEY.
     */
    public static AiService fromEnv() {
        String groq = System.getenv("GROQ_API_KEY");
        if (groq != null && !groq.isBlank()) {
            return new AiService(groq, Provider.GROQ);
        }
        String nvidia = System.getenv("NVIDIA_API_KEY");
        if (nvidia != null && !nvidia.isBlank()) {
            return new AiService(nvidia, Provider.NEMOTRON);
        }
        throw new IllegalStateException(
                "هیچ کلید API تنظیم نشده است. GROQ_API_KEY یا NVIDIA_API_KEY را تنظیم کنید.");
    }

    public String ask(String question) throws Exception {
        return ask(question,
                "You are Kavira, a Persian enterprise intelligence assistant. " +
                "Always respond in Persian. Be accurate and do not fabricate facts.");
    }

    public String ask(String question, String systemPrompt) throws Exception {
        String jsonBody = buildBody(question, systemPrompt);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(provider.url))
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

    public String providerName() {
        return provider.name();
    }

    public String modelName() {
        return model;
    }

    private String buildBody(String question, String systemPrompt) {
        return """
            {
              "model": "%s",
              "messages": [
                {"role": "system", "content": "%s"},
                {"role": "user", "content": "%s"}
              ],
              "temperature": 0.3,
              "max_tokens": 2048
            }
            """.formatted(model, escapeJson(systemPrompt), escapeJson(question));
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

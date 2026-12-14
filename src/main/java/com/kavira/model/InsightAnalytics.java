package com.kavira.model;

import java.util.Map;

public record InsightAnalytics(long total, Map<String, Long> byCategory) {
    public InsightAnalytics {
        byCategory = Map.copyOf(byCategory);
    }
}

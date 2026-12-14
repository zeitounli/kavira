package com.kavira.model;

import java.time.Instant;

public record Insight(int id, String title, String category, String details, Instant createdAt) {
}

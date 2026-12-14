package com.kavira.service;

import com.kavira.data.InsightRepository;
import com.kavira.model.Insight;
import com.kavira.model.InsightAnalytics;

import java.io.IOException;
import java.nio.file.Path;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

public final class InsightService {
    private final InsightRepository repository;

    public InsightService(InsightRepository repository) {
        this.repository = repository;
    }

    public Insight create(String title, String category, String details) throws SQLException {
        return repository.create(required(title, "Title", 160), required(category, "Category", 80),
                required(details, "Details", 5000));
    }

    public Optional<Insight> update(int id, String title, String category, String details) throws SQLException {
        if (id < 1) {
            throw new IllegalArgumentException("Insight ID must be positive");
        }
        return repository.update(id, required(title, "Title", 160), required(category, "Category", 80),
                required(details, "Details", 5000));
    }

    public boolean delete(int id) throws SQLException {
        if (id < 1) {
            throw new IllegalArgumentException("Insight ID must be positive");
        }
        return repository.delete(id);
    }

    public List<Insight> search(String query) throws SQLException {
        return repository.search(query);
    }

    public InsightAnalytics analytics() throws SQLException {
        return repository.analytics();
    }

    public void exportPdf(Path destination) throws SQLException, IOException {
        new InsightPdfExporter().export(repository.findAll(), destination);
    }

    private String required(String value, String field, int maximumLength) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(field + " is required");
        }
        String normalized = value.trim();
        if (normalized.length() > maximumLength) {
            throw new IllegalArgumentException(field + " must be at most " + maximumLength + " characters");
        }
        return normalized;
    }
}

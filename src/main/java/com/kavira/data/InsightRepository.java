package com.kavira.data;

import com.kavira.model.Insight;
import com.kavira.model.InsightAnalytics;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public final class InsightRepository {
    private final String jdbcUrl;

    public InsightRepository(Path databaseFile) throws IOException, SQLException {
        Path absoluteFile = databaseFile.toAbsolutePath();
        Files.createDirectories(absoluteFile.getParent());
        this.jdbcUrl = "jdbc:sqlite:" + absoluteFile;
        initialize();
    }

    private Connection connect() throws SQLException {
        return DriverManager.getConnection(jdbcUrl);
    }

    private void initialize() throws SQLException {
        try (Connection connection = connect(); Statement statement = connection.createStatement()) {
            statement.execute("""
                    CREATE TABLE IF NOT EXISTS insights (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        title TEXT NOT NULL,
                        category TEXT NOT NULL,
                        details TEXT NOT NULL,
                        created_at TEXT NOT NULL
                    )
                    """);
        }
    }

    public Insight create(String title, String category, String details) throws SQLException {
        Instant createdAt = Instant.now();
        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(
                     "INSERT INTO insights (title, category, details, created_at) VALUES (?, ?, ?, ?)")) {
            statement.setString(1, title);
            statement.setString(2, category);
            statement.setString(3, details);
            statement.setString(4, createdAt.toString());
            statement.executeUpdate();
            try (Statement idStatement = connection.createStatement();
                 ResultSet result = idStatement.executeQuery("SELECT last_insert_rowid()")) {
                if (!result.next()) {
                    throw new SQLException("SQLite did not return the new insight ID");
                }
                return new Insight(result.getInt(1), title, category, details, createdAt);
            }
        }
    }

    public Optional<Insight> findById(int id) throws SQLException {
        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(
                     "SELECT id, title, category, details, created_at FROM insights WHERE id = ?")) {
            statement.setInt(1, id);
            try (ResultSet result = statement.executeQuery()) {
                return result.next() ? Optional.of(readInsight(result)) : Optional.empty();
            }
        }
    }

    public Optional<Insight> update(int id, String title, String category, String details) throws SQLException {
        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement(
                     "UPDATE insights SET title = ?, category = ?, details = ? WHERE id = ?")) {
            statement.setString(1, title);
            statement.setString(2, category);
            statement.setString(3, details);
            statement.setInt(4, id);
            if (statement.executeUpdate() == 0) {
                return Optional.empty();
            }
        }
        return findById(id);
    }

    public boolean delete(int id) throws SQLException {
        try (Connection connection = connect();
             PreparedStatement statement = connection.prepareStatement("DELETE FROM insights WHERE id = ?")) {
            statement.setInt(1, id);
            return statement.executeUpdate() > 0;
        }
    }

    public List<Insight> findAll() throws SQLException {
        return query("SELECT id, title, category, details, created_at FROM insights ORDER BY created_at DESC, id DESC");
    }

    public List<Insight> search(String query) throws SQLException {
        if (query == null || query.isBlank()) {
            return findAll();
        }
        String sql = """
                SELECT id, title, category, details, created_at FROM insights
                WHERE instr(lower(title), lower(?)) > 0
                   OR instr(lower(category), lower(?)) > 0
                   OR instr(lower(details), lower(?)) > 0
                ORDER BY created_at DESC, id DESC
                """;
        try (Connection connection = connect(); PreparedStatement statement = connection.prepareStatement(sql)) {
            String needle = query.trim();
            statement.setString(1, needle);
            statement.setString(2, needle);
            statement.setString(3, needle);
            try (ResultSet result = statement.executeQuery()) {
                return readInsights(result);
            }
        }
    }

    public InsightAnalytics analytics() throws SQLException {
        long total = 0;
        Map<String, Long> byCategory = new LinkedHashMap<>();
        try (Connection connection = connect();
             Statement statement = connection.createStatement();
             ResultSet result = statement.executeQuery(
                     "SELECT category, COUNT(*) AS total FROM insights GROUP BY category ORDER BY category")) {
            while (result.next()) {
                long count = result.getLong("total");
                total += count;
                byCategory.put(result.getString("category"), count);
            }
        }
        return new InsightAnalytics(total, byCategory);
    }

    private List<Insight> query(String sql) throws SQLException {
        try (Connection connection = connect();
             Statement statement = connection.createStatement();
             ResultSet result = statement.executeQuery(sql)) {
            return readInsights(result);
        }
    }

    private List<Insight> readInsights(ResultSet result) throws SQLException {
        List<Insight> insights = new ArrayList<>();
        while (result.next()) {
            insights.add(readInsight(result));
        }
        return insights;
    }

    private Insight readInsight(ResultSet result) throws SQLException {
        return new Insight(
                result.getInt("id"),
                result.getString("title"),
                result.getString("category"),
                result.getString("details"),
                Instant.parse(result.getString("created_at"))
        );
    }
}

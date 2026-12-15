package com.kavira.data;

import com.kavira.model.ChatMessage;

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
import java.util.List;
import java.util.Optional;

/**
 * لایه‌ی دسترسی به جدول chat_messages در SQLite.
 */
public class ChatRepository {

    private static final Path DB_DIR = Path.of(System.getProperty("user.home"), ".kavira");
    private static final Path DB_PATH = DB_DIR.resolve("insights.db");
    private static final String URL = "jdbc:sqlite:" + DB_PATH;

    public ChatRepository() {
        ensureSchema();
    }

    private void ensureSchema() {
        try {
            Files.createDirectories(DB_DIR);
            try (Connection conn = DriverManager.getConnection(URL);
                 Statement st = conn.createStatement()) {
                st.execute("""
                    CREATE TABLE IF NOT EXISTS chat_messages (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        role TEXT NOT NULL,
                        content TEXT NOT NULL,
                        created_at TEXT NOT NULL
                    )
                    """);
            }
        } catch (Exception e) {
            throw new RuntimeException("خطا در ساخت جدول chat_messages", e);
        }
    }

    public ChatMessage save(ChatMessage msg) {
        String sql = "INSERT INTO chat_messages(role, content, created_at) VALUES(?,?,?)";
        try (Connection conn = DriverManager.getConnection(URL);
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, msg.role());
            ps.setString(2, msg.content());
            ps.setString(3, msg.createdAt().toString());
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) return msg.withId(keys.getLong(1));
            }
            return msg;
        } catch (SQLException e) {
            throw new RuntimeException("خطا در ذخیره‌ی پیام", e);
        }
    }

    public List<ChatMessage> findAll() {
        String sql = "SELECT id, role, content, created_at FROM chat_messages ORDER BY id ASC";
        List<ChatMessage> out = new ArrayList<>();
        try (Connection conn = DriverManager.getConnection(URL);
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) {
                out.add(new ChatMessage(
                        rs.getLong("id"),
                        rs.getString("role"),
                        rs.getString("content"),
                        Instant.parse(rs.getString("created_at"))
                ));
            }
        } catch (SQLException e) {
            throw new RuntimeException("خطا در خواندن پیام‌ها", e);
        }
        return out;
    }

    public List<ChatMessage> search(String query) {
        String sql = "SELECT id, role, content, created_at FROM chat_messages " +
                     "WHERE content LIKE ? ORDER BY id ASC";
        List<ChatMessage> out = new ArrayList<>();
        try (Connection conn = DriverManager.getConnection(URL);
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, "%" + query + "%");
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    out.add(new ChatMessage(
                            rs.getLong("id"),
                            rs.getString("role"),
                            rs.getString("content"),
                            Instant.parse(rs.getString("created_at"))
                    ));
                }
            }
        } catch (SQLException e) {
            throw new RuntimeException("خطا در جستجوی پیام‌ها", e);
        }
        return out;
    }

    public void deleteAll() {
        try (Connection conn = DriverManager.getConnection(URL);
             Statement st = conn.createStatement()) {
            st.executeUpdate("DELETE FROM chat_messages");
        } catch (SQLException e) {
            throw new RuntimeException("خطا در پاک‌سازی پیام‌ها", e);
        }
    }

    public Optional<ChatMessage> findLast() {
        String sql = "SELECT id, role, content, created_at FROM chat_messages ORDER BY id DESC LIMIT 1";
        try (Connection conn = DriverManager.getConnection(URL);
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {
            if (rs.next()) {
                return Optional.of(new ChatMessage(
                        rs.getLong("id"),
                        rs.getString("role"),
                        rs.getString("content"),
                        Instant.parse(rs.getString("created_at"))
                ));
            }
        } catch (SQLException e) {
            throw new RuntimeException("خطا در خواندن آخرین پیام", e);
        }
        return Optional.empty();
    }
          }

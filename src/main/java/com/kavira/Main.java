package com.kavira;

import com.kavira.data.InsightRepository;
import com.kavira.service.InsightService;
import com.kavira.ui.KaviraDashboard;
import com.kavira.web.HtmlGenerator;

import javax.swing.SwingUtilities;
import java.nio.file.Path;

/**
 * Kavira — Main entry point.
 * هم داشبورد HTML را می‌سازد و هم پنجره‌ی Swing داشبورد را باز می‌کند.
 */
public class Main {
    public static void main(String[] args) throws Exception {
        Path htmlOut = Path.of("docs/index.html");
        Path dbPath = Path.of(System.getProperty("user.home"), ".kavira", "insights.db");

        System.out.println("🌐 Generating HTML dashboard...");
        HtmlGenerator.generate(htmlOut);
        System.out.println("✅ HTML dashboard generated.");

        SwingUtilities.invokeLater(() -> {
            try {
                InsightService service = new InsightService(new InsightRepository(dbPath));
                new KaviraDashboard(service).setVisible(true);
            } catch (Exception e) {
                System.err.println("❌ Failed to open Kavira dashboard: " + e.getMessage());
                e.printStackTrace();
            }
        });
    }
}

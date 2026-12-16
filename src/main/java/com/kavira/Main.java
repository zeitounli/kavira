package com.kavira;

import com.kavira.data.InsightRepository;
import com.kavira.service.InsightService;
import com.kavira.ui.KaviraDashboard;
import com.kavira.web.HtmlGenerator;

import javax.swing.SwingUtilities;
import java.nio.file.Path;

/**
 * Kavira — Main entry point.
 *
 * حالت‌ها:
 *   java ... Main web   → فقط HTML می‌سازد (برای CI / headless)
 *   java ... Main       → HTML + پنجره‌ی Swing داشبورد
 */
public class Main {
    public static void main(String[] args) throws Exception {
        boolean webOnly = args.length > 0 && "web".equalsIgnoreCase(args[0]);

        Path htmlOut = Path.of("docs/index.html");
        Path dbPath = Path.of(System.getProperty("user.home"), ".kavira", "insights.db");

        System.out.println("🌐 Generating HTML dashboard...");
        HtmlGenerator.generate(htmlOut);
        System.out.println("✅ HTML dashboard generated.");

        if (webOnly || java.awt.GraphicsEnvironment.isHeadless()) {
            System.out.println("ℹ️  Headless/web mode — skipping Swing UI.");
            return;
        }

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

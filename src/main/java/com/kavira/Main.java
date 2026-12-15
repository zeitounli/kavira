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
        System.out.println("🌐 Generating HTML dashboard...");
        HtmlGenerator.generate(Path.of("docs/index.html"));
        System.out.println("✅ HTML dashboard generated.");

        SwingUtilities.invokeLater(() -> {
            try {
                InsightService service = new InsightService(new InsightRepository());
                new KaviraDashboard(service).setVisible(true);
            } catch (Exception e) {
                System.err.println("❌ Failed to open Kavira dashboard: " + e.getMessage());
                e.printStackTrace();
            }
        });
    }
}

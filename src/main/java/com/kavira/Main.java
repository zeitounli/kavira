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
 *   java ... Main web   → فقط برای CI (headless) — بدون باز کردن Swing، بدون دست‌زدن به index.html
 *   java ... Main html  → فقط تولید HTML داشبورد در docs/index.html (بازنویسی می‌کند!)
 *   java ... Main       → پنجره‌ی Swing داشبورد (اگر headless نباشد)
 */
public class Main {
    public static void main(String[] args) throws Exception {
        boolean webOnly = args.length > 0 && "web".equalsIgnoreCase(args[0]);
        boolean htmlOnly = args.length > 0 && "html".equalsIgnoreCase(args[0]);

        Path htmlOut = Path.of("docs/index.html");
        Path dbPath = Path.of(System.getProperty("user.home"), ".kavira", "insights.db");

        // ⚠️ مهم: در حالت web (CI) یا عادی، فایل docs/index.html را بازنویسی نمی‌کنیم
        // چون docs/index.html صفحه‌ی چت (Chat UI) است.
        if (htmlOnly) {
            System.out.println("🌐 Generating HTML dashboard (overwriting docs/index.html)...");
            HtmlGenerator.generate(htmlOut);
            System.out.println("✅ HTML dashboard generated.");
        } else {
            System.out.println("ℹ️  Skipping HTML generation to preserve docs/index.html (Chat UI).");
        }

        // در حالت web یا محیط headless، پنجره‌ی Swing را باز نمی‌کنیم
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

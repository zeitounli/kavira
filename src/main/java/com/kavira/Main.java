package com.kavira;

import com.kavira.web.HtmlGenerator;

import java.awt.GraphicsEnvironment;
import java.nio.file.Path;

/**
 * نقطه‌ی ورود Kavira
 *
 * حالت‌ها:
 *   web     → فقط HTML تولید کن (برای CI)
 *   headless → فقط بررسی، بدون Swing
 *   swing   → رابط گرافیکی (نیازمند نمایشگر)
 */
public class Main {

    public static void main(String[] args) throws Exception {
        String mode = args.length > 0 ? args[0] : "swing";

        // بررسی محیط headless
        boolean isHeadless = GraphicsEnvironment.isHeadless();

        if ("web".equals(mode) || "generate".equals(mode)) {
            System.out.println("🌐 Generating HTML dashboard...");
            HtmlGenerator.generate(Path.of("docs/index.html"));
            System.out.println("✅ Done!");
            return;
        }

        if ("headless".equals(mode) || isHeadless) {
            System.out.println("Headless mode — skipping Swing UI");
            return;
        }

        // Swing UI (فقط در محیط گرافیکی)
        System.out.println("🖥️ Starting Kavira Desktop...");
        javax.swing.SwingUtilities.invokeLater(() -> {
            try {
                new com.kavira.ui.MainWindow().setVisible(true);
            } catch (Exception e) {
                e.printStackTrace();
            }
        });
    }
}

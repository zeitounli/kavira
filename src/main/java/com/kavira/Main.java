package com.kavira;

import com.kavira.web.HtmlGenerator;

import java.awt.GraphicsEnvironment;
import java.nio.file.Path;

/**
 * نقطه‌ی ورود Kavira
 *
 * حالت‌ها:
 *   web      → تولید HTML (برای CI)
 *   headless → فقط بررسی
 *   swing    → رابط گرافیکی (نیازمند نمایشگر)
 */
public class Main {

    public static void main(String[] args) throws Exception {
        String mode = args.length > 0 ? args[0] : "swing";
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

        // Swing UI — با reflection تا اگر MainWindow نبود، خطا نده
        try {
            Class<?> mainWindowClass = Class.forName("com.kavira.ui.MainWindow");
            Object instance = mainWindowClass.getDeclaredConstructor().newInstance();
            javax.swing.SwingUtilities.invokeLater(() -> {
                try {
                    mainWindowClass.getMethod("setVisible", boolean.class)
                                 .invoke(instance, true);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        } catch (ClassNotFoundException e) {
            System.out.println("⚠️ MainWindow not found — UI disabled");
            System.out.println("✅ Kavira core is ready. Use 'web' mode for dashboard.");
        }
    }
}

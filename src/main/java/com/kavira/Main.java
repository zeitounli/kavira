package com.kavira;

import com.kavira.web.HtmlGenerator;

import java.nio.file.Path;

/**
 * Kavira — Main entry point
 * فقط برای تولید HTML داشبورد
 */
public class Main {
    public static void main(String[] args) throws Exception {
        System.out.println("🌐 Generating HTML dashboard...");
        HtmlGenerator.generate(Path.of("docs/index.html"));
        System.out.println("✅ Done!");
    }
}

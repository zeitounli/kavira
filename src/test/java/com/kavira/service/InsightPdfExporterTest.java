package com.kavira.service;

import com.kavira.data.InsightRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertTrue;

class InsightPdfExporterTest {
    @TempDir
    Path temporaryDirectory;

    @Test
    void exportsAReadablePdfForStoredInsights() throws Exception {
        InsightService service = new InsightService(
                new InsightRepository(temporaryDirectory.resolve("insights.db")));
        service.create("Quarterly review", "Finance", "Revenue grew by twelve percent.");
        Path output = temporaryDirectory.resolve("reports/kavira.pdf");

        service.exportPdf(output);

        byte[] pdf = Files.readAllBytes(output);
        assertTrue(pdf.length > 100);
        assertTrue(new String(pdf, 0, 5).equals("%PDF-"));
    }
}

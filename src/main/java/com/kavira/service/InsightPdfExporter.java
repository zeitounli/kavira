package com.kavira.service;

import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.kavira.model.Insight;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

public final class InsightPdfExporter {
    public void export(List<Insight> insights, Path destination) throws IOException {
        Path absoluteDestination = destination.toAbsolutePath();
        Path parent = absoluteDestination.getParent();
        if (parent != null) {
            Files.createDirectories(parent);
        }

        try (PdfWriter writer = new PdfWriter(absoluteDestination.toString());
             PdfDocument pdf = new PdfDocument(writer);
             Document document = new Document(pdf)) {
            document.add(new Paragraph("Kavira Insight Report").setBold().setFontSize(20));
            document.add(new Paragraph("Total insights: " + insights.size()));
            document.add(new Paragraph(" "));
            for (Insight insight : insights) {
                document.add(new Paragraph(insight.title()).setBold().setFontSize(14));
                document.add(new Paragraph("Category: " + insight.category()));
                document.add(new Paragraph("Created: " + insight.createdAt()));
                document.add(new Paragraph(insight.details()));
                document.add(new Paragraph(" "));
            }
        }
    }
}

package com.kavira.service;

import com.kavira.data.InsightRepository;
import com.kavira.model.Insight;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class InsightServiceTest {
    @TempDir
    Path temporaryDirectory;

    private InsightService service;

    @BeforeEach
    void setUp() throws Exception {
        service = new InsightService(new InsightRepository(temporaryDirectory.resolve("insights.db")));
    }

    @Test
    void createsSearchesUpdatesAndDeletesInsights() throws Exception {
        Insight created = service.create("Market analysis", "Research", "Growth trends and forecasts");

        assertEquals(1, service.search("growth").size());
        assertEquals("Market analysis", service.search("RESEARCH").get(0).title());
        assertTrue(service.update(created.id(), "Market outlook", "Strategy", "Updated forecast").isPresent());
        assertEquals("Market outlook", service.search("market").get(0).title());
        assertTrue(service.delete(created.id()));
        assertFalse(service.delete(created.id()));
        assertTrue(service.search("").isEmpty());
    }

    @Test
    void reportsCountsByCategory() throws Exception {
        service.create("One", "Research", "First");
        service.create("Two", "Research", "Second");
        service.create("Three", "Planning", "Third");

        assertEquals(3, service.analytics().total());
        assertEquals(2L, service.analytics().byCategory().get("Research"));
        assertEquals(1L, service.analytics().byCategory().get("Planning"));
    }

    @Test
    void rejectsBlankAndOverlongFields() {
        assertThrows(IllegalArgumentException.class, () -> service.create(" ", "Research", "Details"));
        assertThrows(IllegalArgumentException.class,
                () -> service.create("x".repeat(161), "Research", "Details"));
    }

    @Test
    void persistsInsightsAcrossRepositoryInstances() throws Exception {
        Path database = temporaryDirectory.resolve("persistent.db");
        InsightService first = new InsightService(new InsightRepository(database));
        first.create("Persisted", "Operations", "Survives restart");

        InsightService reopened = new InsightService(new InsightRepository(database));
        List<Insight> results = reopened.search("persisted");

        assertEquals(1, results.size());
        assertEquals("Operations", results.get(0).category());
    }
}

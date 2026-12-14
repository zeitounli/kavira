package com.kavira;

import com.kavira.data.InsightRepository;
import com.kavira.service.InsightService;
import com.kavira.ui.KaviraDashboard;

import javax.swing.JOptionPane;
import javax.swing.SwingUtilities;
import java.nio.file.Path;

public final class Main {
    private Main() {
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            try {
                Path database = Path.of(System.getProperty("user.home"), ".kavira", "insights.db");
                InsightService service = new InsightService(new InsightRepository(database));
                new KaviraDashboard(service).setVisible(true);
            } catch (Exception exception) {
                JOptionPane.showMessageDialog(
                        null,
                        "Kavira could not start: " + exception.getMessage(),
                        "Startup error",
                        JOptionPane.ERROR_MESSAGE
                );
            }
        });
    }
}

package com.kavira.ui;

import com.kavira.model.Insight;
import com.kavira.model.InsightAnalytics;
import com.kavira.service.InsightService;

import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JFileChooser;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JSplitPane;
import javax.swing.JTable;
import javax.swing.JTextArea;
import javax.swing.JTextField;
import javax.swing.ListSelectionModel;
import javax.swing.SwingConstants;
import javax.swing.event.DocumentEvent;
import javax.swing.event.DocumentListener;
import javax.swing.table.DefaultTableModel;
import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.GridLayout;
import java.sql.SQLException;
import java.time.format.DateTimeFormatter;
import java.util.List;

public final class KaviraDashboard extends JFrame {
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final InsightService service;
    private final JTextField searchField = new JTextField();
    private final JTextField titleField = new JTextField();
    private final JTextField categoryField = new JTextField();
    private final JTextArea detailsField = new JTextArea(5, 24);
    private final JLabel analyticsLabel = new JLabel("Loading analytics...");
    private final DefaultTableModel tableModel = new DefaultTableModel(
            new Object[]{"ID", "Title", "Category", "Details", "Created"}, 0
    ) {
        @Override
        public boolean isCellEditable(int row, int column) {
            return false;
        }
    };
    private final JTable table = new JTable(tableModel);

    public KaviraDashboard(InsightService service) throws SQLException {
        this.service = service;
        setTitle("Kavira — Enterprise Intelligence");
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setMinimumSize(new Dimension(900, 600));
        setSize(1100, 720);
        setLocationRelativeTo(null);
        buildUi();
        refresh();
    }

    private void buildUi() {
        JPanel root = new JPanel(new BorderLayout(16, 16));
        root.setBorder(BorderFactory.createEmptyBorder(20, 24, 20, 24));
        root.setBackground(new Color(248, 250, 252));

        JLabel heading = new JLabel("KAVIRA  |  INSIGHT LIBRARY");
        heading.setFont(new Font("SansSerif", Font.BOLD, 24));
        heading.setForeground(new Color(26, 27, 75));
        JLabel subtitle = new JLabel("Save, find, analyze, and export your knowledge.");
        subtitle.setForeground(new Color(80, 90, 110));
        JPanel header = new JPanel(new GridLayout(2, 1, 0, 4));
        header.setOpaque(false);
        header.add(heading);
        header.add(subtitle);
        root.add(header, BorderLayout.NORTH);

        JPanel library = new JPanel(new BorderLayout(8, 8));
        library.setOpaque(false);
        JPanel searchPanel = new JPanel(new BorderLayout(8, 0));
        searchPanel.setOpaque(false);
        searchPanel.add(new JLabel("Search"), BorderLayout.WEST);
        searchField.setToolTipText("Search titles, categories, and details");
        searchPanel.add(searchField, BorderLayout.CENTER);
        library.add(searchPanel, BorderLayout.NORTH);

        table.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        table.setAutoCreateRowSorter(true);
        table.getColumnModel().getColumn(0).setPreferredWidth(45);
        table.getColumnModel().getColumn(1).setPreferredWidth(170);
        table.getColumnModel().getColumn(2).setPreferredWidth(100);
        table.getColumnModel().getColumn(3).setPreferredWidth(300);
        library.add(new JScrollPane(table), BorderLayout.CENTER);

        JPanel editor = buildEditor();
        JSplitPane content = new JSplitPane(JSplitPane.HORIZONTAL_SPLIT, library, editor);
        content.setResizeWeight(0.65);
        content.setBorder(null);
        root.add(content, BorderLayout.CENTER);

        JPanel footer = new JPanel(new BorderLayout(8, 0));
        footer.setOpaque(false);
        analyticsLabel.setHorizontalAlignment(SwingConstants.LEFT);
        footer.add(analyticsLabel, BorderLayout.CENTER);
        JButton exportButton = new JButton("Export PDF");
        exportButton.addActionListener(event -> exportPdf());
        footer.add(exportButton, BorderLayout.EAST);
        root.add(footer, BorderLayout.SOUTH);

        searchField.getDocument().addDocumentListener(new DocumentListener() {
            @Override
            public void insertUpdate(DocumentEvent event) {
                refreshSafely();
            }

            @Override
            public void removeUpdate(DocumentEvent event) {
                refreshSafely();
            }

            @Override
            public void changedUpdate(DocumentEvent event) {
                refreshSafely();
            }
        });
        table.getSelectionModel().addListSelectionListener(event -> {
            if (!event.getValueIsAdjusting()) {
                loadSelection();
            }
        });
        setContentPane(root);
    }

    private JPanel buildEditor() {
        JPanel editor = new JPanel(new BorderLayout(8, 8));
        editor.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(new Color(220, 226, 235)),
                BorderFactory.createEmptyBorder(12, 12, 12, 12)
        ));
        editor.setBackground(Color.WHITE);

        JLabel title = new JLabel("Insight details");
        title.setFont(title.getFont().deriveFont(Font.BOLD, 16f));
        editor.add(title, BorderLayout.NORTH);

        JPanel fields = new JPanel(new GridLayout(0, 1, 0, 6));
        fields.setOpaque(false);
        fields.add(new JLabel("Title"));
        fields.add(titleField);
        fields.add(new JLabel("Category"));
        fields.add(categoryField);
        fields.add(new JLabel("Details"));
        detailsField.setLineWrap(true);
        detailsField.setWrapStyleWord(true);
        fields.add(new JScrollPane(detailsField));
        editor.add(fields, BorderLayout.CENTER);

        JButton saveButton = new JButton("Save insight");
        saveButton.addActionListener(event -> saveInsight());
        JButton clearButton = new JButton("New");
        clearButton.addActionListener(event -> clearEditor());
        JButton deleteButton = new JButton("Delete");
        deleteButton.addActionListener(event -> deleteInsight());
        JPanel actions = new JPanel(new FlowLayout(FlowLayout.RIGHT, 6, 0));
        actions.setOpaque(false);
        actions.add(clearButton);
        actions.add(deleteButton);
        actions.add(saveButton);
        editor.add(actions, BorderLayout.SOUTH);
        return editor;
    }

    private void refresh() throws SQLException {
        List<Insight> insights = service.search(searchField.getText());
        tableModel.setRowCount(0);
        for (Insight insight : insights) {
            tableModel.addRow(new Object[]{
                    insight.id(), insight.title(), insight.category(), insight.details(),
                    DATE_FORMAT.format(insight.createdAt().atZone(java.time.ZoneId.systemDefault()))
            });
        }
        InsightAnalytics analytics = service.analytics();
        analyticsLabel.setText("Insights: " + analytics.total() + "  |  Categories: "
                + (analytics.byCategory().isEmpty() ? "none" : analytics.byCategory()));
    }

    private void refreshSafely() {
        try {
            refresh();
        } catch (SQLException exception) {
            showError(exception);
        }
    }

    private void loadSelection() {
        int selected = table.getSelectedRow();
        if (selected < 0) {
            return;
        }
        int modelRow = table.convertRowIndexToModel(selected);
        titleField.setText(String.valueOf(tableModel.getValueAt(modelRow, 1)));
        categoryField.setText(String.valueOf(tableModel.getValueAt(modelRow, 2)));
        detailsField.setText(String.valueOf(tableModel.getValueAt(modelRow, 3)));
    }

    private void saveInsight() {
        try {
            int selected = table.getSelectedRow();
            if (selected < 0) {
                service.create(titleField.getText(), categoryField.getText(), detailsField.getText());
            } else {
                int modelRow = table.convertRowIndexToModel(selected);
                int id = (int) tableModel.getValueAt(modelRow, 0);
                service.update(id, titleField.getText(), categoryField.getText(), detailsField.getText())
                        .orElseThrow(() -> new SQLException("The selected insight no longer exists"));
            }
            clearEditor();
            refresh();
        } catch (Exception exception) {
            showError(exception);
        }
    }

    private void deleteInsight() {
        int selected = table.getSelectedRow();
        if (selected < 0) {
            return;
        }
        int answer = JOptionPane.showConfirmDialog(this, "Delete the selected insight?", "Confirm deletion",
                JOptionPane.YES_NO_OPTION, JOptionPane.WARNING_MESSAGE);
        if (answer != JOptionPane.YES_OPTION) {
            return;
        }
        try {
            int modelRow = table.convertRowIndexToModel(selected);
            int id = (int) tableModel.getValueAt(modelRow, 0);
            service.delete(id);
            clearEditor();
            refresh();
        } catch (Exception exception) {
            showError(exception);
        }
    }

    private void exportPdf() {
        JFileChooser chooser = new JFileChooser();
        chooser.setSelectedFile(new java.io.File("kavira-insights.pdf"));
        if (chooser.showSaveDialog(this) != JFileChooser.APPROVE_OPTION) {
            return;
        }
        try {
            service.exportPdf(chooser.getSelectedFile().toPath());
            JOptionPane.showMessageDialog(this, "PDF report exported successfully.");
        } catch (Exception exception) {
            showError(exception);
        }
    }

    private void clearEditor() {
        table.clearSelection();
        titleField.setText("");
        categoryField.setText("");
        detailsField.setText("");
        titleField.requestFocusInWindow();
    }

    private void showError(Exception exception) {
        JOptionPane.showMessageDialog(this, exception.getMessage(), "Kavira error", JOptionPane.ERROR_MESSAGE);
    }
}

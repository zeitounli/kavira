package com.kavira.ui;

import com.kavira.service.AiService;
import com.kavira.service.ChatService;
import com.kavira.util.PersianFormatter;
import com.kavira.model.Insight;
import com.kavira.model.InsightAnalytics;
import com.kavira.service.InsightService;
import com.kavira.util.PersianDate;
import com.kavira.util.PersianDigits;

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
import javax.swing.table.DefaultTableCellRenderer;
import javax.swing.table.DefaultTableModel;
import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Component;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.GridLayout;
import java.sql.SQLException;
import java.util.List;

public final class KaviraDashboard extends JFrame {

    private final InsightService service;
    private final JTextField searchField = new JTextField();
    private final JTextField titleField = new JTextField();
    private final JTextField categoryField = new JTextField();
    private final JTextArea detailsField = new JTextArea(5, 24);
    private final JLabel analyticsLabel = new JLabel("در حال بارگذاری آمار...");
    private final DefaultTableModel tableModel = new DefaultTableModel(
            new Object[]{"شناسه", "عنوان", "دسته", "جزئیات", "تاریخ ایجاد"}, 0
    ) {
        @Override
        public boolean isCellEditable(int row, int column) {
            return false;
        }
    };
    private final JTable table = new JTable(tableModel);
    private ChatService chatService;

    public KaviraDashboard(InsightService service) throws SQLException {
        this.service = service;
        setTitle("کاویرا — پلتفرم هوشمندی سازمانی");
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
        root.setComponentOrientation(java.awt.ComponentOrientation.RIGHT_TO_LEFT);

        JLabel heading = new JLabel("کاویرا  |  کتابخانه‌ی دانش");
        heading.setFont(new Font("Vazirmatn", Font.BOLD, 24));
        heading.setForeground(new Color(26, 27, 75));
        JLabel subtitle = new JLabel("ذخیره، جستجو، تحلیل و خروجی دانش شما.");
        subtitle.setForeground(new Color(80, 90, 110));
        JPanel header = new JPanel(new GridLayout(2, 1, 0, 4));
        header.setOpaque(false);
        header.setComponentOrientation(java.awt.ComponentOrientation.RIGHT_TO_LEFT);
        header.add(heading);
        header.add(subtitle);
        root.add(header, BorderLayout.NORTH);

        JPanel library = new JPanel(new BorderLayout(8, 8));
        library.setOpaque(false);
        JPanel searchPanel = new JPanel(new BorderLayout(8, 0));
        searchPanel.setOpaque(false);
        searchPanel.add(new JLabel("جستجو:"), BorderLayout.WEST);
        searchField.setToolTipText("جستجو در عنوان، دسته و جزئیات");
        searchPanel.add(searchField, BorderLayout.CENTER);
        library.add(searchPanel, BorderLayout.NORTH);

        table.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        table.setAutoCreateRowSorter(true);
        table.setComponentOrientation(java.awt.ComponentOrientation.RIGHT_TO_LEFT);
        table.getColumnModel().getColumn(0).setPreferredWidth(45);
        table.getColumnModel().getColumn(1).setPreferredWidth(170);
        table.getColumnModel().getColumn(2).setPreferredWidth(100);
        table.getColumnModel().getColumn(3).setPreferredWidth(300);

        DefaultTableCellRenderer persianRenderer = new DefaultTableCellRenderer() {
            @Override
            public Component getTableCellRendererComponent(JTable table, Object value,
                                                           boolean isSelected, boolean hasFocus,
                                                           int row, int column) {
                Object val = value;
                if (column == 0 && value != null) {
                    val = PersianDigits.toPersian(String.valueOf(value));
                }
                return super.getTableCellRendererComponent(table, val, isSelected, hasFocus, row, column);
            }
        };
        persianRenderer.setHorizontalAlignment(SwingConstants.CENTER);
        table.getColumnModel().getColumn(0).setCellRenderer(persianRenderer);

        library.add(new JScrollPane(table), BorderLayout.CENTER);

        JPanel editor = buildEditor();
        JSplitPane content = new JSplitPane(JSplitPane.HORIZONTAL_SPLIT, library, editor);
        content.setResizeWeight(0.65);
        content.setBorder(null);
        root.add(content, BorderLayout.CENTER);

        JPanel footer = new JPanel(new BorderLayout(8, 0));
        footer.setOpaque(false);
        analyticsLabel.setHorizontalAlignment(SwingConstants.RIGHT);
        footer.add(analyticsLabel, BorderLayout.CENTER);
        JButton exportButton = new JButton("خروجی PDF");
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
        editor.setComponentOrientation(java.awt.ComponentOrientation.RIGHT_TO_LEFT);

        JLabel title = new JLabel("جزئیات دانش");
        title.setFont(title.getFont().deriveFont(Font.BOLD, 16f));
        editor.add(title, BorderLayout.NORTH);

        JPanel fields = new JPanel(new GridLayout(0, 1, 0, 6));
        fields.setOpaque(false);
        fields.add(new JLabel("عنوان"));
        fields.add(titleField);
        fields.add(new JLabel("دسته"));
        fields.add(categoryField);
        fields.add(new JLabel("جزئیات"));
        detailsField.setLineWrap(true);
        detailsField.setWrapStyleWord(true);
        fields.add(new JScrollPane(detailsField));
        editor.add(fields, BorderLayout.CENTER);

        JButton saveButton = new JButton("ذخیره");
        saveButton.addActionListener(event -> saveInsight());
        JButton clearButton = new JButton("جدید");
        clearButton.addActionListener(event -> clearEditor());
        JButton deleteButton = new JButton("حذف");
        deleteButton.addActionListener(event -> deleteInsight());
        JPanel actions = new JPanel(new FlowLayout(FlowLayout.RIGHT, 6, 0));
        actions.setOpaque(false);
        actions.add(clearButton);
        actions.add(deleteButton);
        actions.add(saveButton);

        JButton chatButton = new JButton("پرسش از AI");
        chatButton.addActionListener(event -> openChatRoom());
        actions.add(chatButton);

        editor.add(actions, BorderLayout.SOUTH);
        return editor;
    }

    private void refresh() throws SQLException {
        List<Insight> insights = service.search(searchField.getText());
        tableModel.setRowCount(0);
        for (Insight insight : insights) {
            tableModel.addRow(new Object[]{
                    insight.id(),
                    insight.title(),
                    insight.category(),
                    insight.details(),
                    PersianDate.toShamsi(insight.createdAt())
            });
        }
        InsightAnalytics analytics = service.analytics();
        analyticsLabel.setText("تعداد دانش‌ها: " + PersianFormatter.formatHezar((long) analytics.total())
                + "  |  دسته‌ها: " + (analytics.byCategory().isEmpty()
                ? "ندارد" : PersianDigits.toPersian(analytics.byCategory().toString())));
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
                        .orElseThrow(() -> new SQLException("پرونده‌ی انتخاب‌شده دیگر وجود ندارد"));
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
        int answer = JOptionPane.showConfirmDialog(this, "آیا از حذف پرونده‌ی انتخاب‌شده مطمئن هستید؟",
                "تأیید حذف", JOptionPane.YES_NO_OPTION, JOptionPane.WARNING_MESSAGE);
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
            JOptionPane.showMessageDialog(this, "گزارش PDF با موفقیت تولید شد.");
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
        JOptionPane.showMessageDialog(this, exception.getMessage(), "خطای کاویرا", JOptionPane.ERROR_MESSAGE);
    }

    private ChatService getChatService() {
        if (chatService == null) {
            try {
                chatService = new ChatService(AiService.fromEnv());
            } catch (IllegalStateException ex) {
                JOptionPane.showMessageDialog(this,
                        "کلید API تنظیم نشده است.\n" +
                        "متغیر محیطی GROQ_API_KEY (پیشنهادی) یا NVIDIA_API_KEY را تنظیم کنید.",
                        "خطای کاویرا", JOptionPane.ERROR_MESSAGE);
                return null;
            }
        }
        return chatService;
    }

    private void openChatRoom() {
        ChatService cs = getChatService();
        if (cs == null) return;
        new KaviraChatRoom(cs).setVisible(true);
    }
}

package com.kavira.ui;

import com.kavira.model.ChatMessage;
import com.kavira.service.ChatService;
import com.kavira.util.PersianDate;
import com.kavira.util.PersianDigits;

import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTextField;
import javax.swing.JTextPane;
import javax.swing.SwingWorker;
import java.awt.BorderLayout;
import java.awt.Component;
import java.awt.ComponentOrientation;
import java.awt.Container;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.Font;
import java.awt.event.ActionEvent;
import java.util.List;

/**
 * پنجره‌ی اصلی Kavira Chat Room — گفتگوی فارسی با هوش مصنوعی.
 */
public class KaviraChatRoom extends JFrame {

    private final ChatService chatService;
    private final JTextPane messageList = new JTextPane();
    private final JTextField inputField = new JTextField();
    private final JButton sendButton = new JButton("ارسال");
    private final JButton clearButton = new JButton("پاک‌کردن");
    private final JButton searchButton = new JButton("جستجو");
    private final JLabel statusLabel = new JLabel("آماده");

    public KaviraChatRoom(ChatService chatService) {
        super("کاویرا — اتاق گفتگو");
        this.chatService = chatService;

        setDefaultCloseOperation(DISPOSE_ON_CLOSE);
        setSize(900, 650);
        setMinimumSize(new Dimension(700, 500));
        setLocationRelativeTo(null);
        setLayout(new BorderLayout(8, 8));

        messageList.setEditable(false);
        messageList.setContentType("text/html");
        messageList.setBorder(BorderFactory.createEmptyBorder(8, 8, 8, 8));
        JScrollPane scroll = new JScrollPane(messageList);
        add(scroll, BorderLayout.CENTER);

        JPanel inputBar = new JPanel(new BorderLayout(6, 6));
        inputBar.setBorder(BorderFactory.createEmptyBorder(8, 8, 8, 8));
        inputBar.add(inputField, BorderLayout.CENTER);
        JPanel buttons = new JPanel(new FlowLayout(FlowLayout.LEFT, 6, 0));
        buttons.add(sendButton);
        buttons.add(searchButton);
        buttons.add(clearButton);
        inputBar.add(buttons, BorderLayout.EAST);
        add(inputBar, BorderLayout.SOUTH);

        JPanel statusBar = new JPanel(new BorderLayout());
        statusBar.setBorder(BorderFactory.createEmptyBorder(4, 8, 4, 8));
        statusBar.add(statusLabel, BorderLayout.WEST);
        add(statusBar, BorderLayout.NORTH);

        sendButton.addActionListener(this::onSend);
        inputField.addActionListener(this::onSend);
        clearButton.addActionListener(this::onClear);
        searchButton.addActionListener(this::onSearch);

        applyRtlAndFont(getContentPane());
        reloadHistory();
        inputField.requestFocusInWindow();
    }

    private void applyRtlAndFont(Component c) {
        c.setComponentOrientation(ComponentOrientation.RIGHT_TO_LEFT);
        c.setFont(new Font("Tahoma", Font.PLAIN, 14));
        if (c instanceof Container cont) {
            for (Component child : cont.getComponents()) {
                applyRtlAndFont(child);
            }
        }
    }

    private void onSend(ActionEvent e) {
        String text = inputField.getText().trim();
        if (text.isEmpty()) return;
        inputField.setText("");
        statusLabel.setText("در حال ارسال...");
        sendButton.setEnabled(false);

        new SwingWorker<ChatMessage, Void>() {
            @Override
            protected ChatMessage doInBackground() throws Exception {
                return chatService.send(text);
            }

            @Override
            protected void done() {
                try {
                    get();
                    reloadHistory();
                    statusLabel.setText("آماده");
                } catch (Exception ex) {
                    statusLabel.setText("خطا");
                    JOptionPane.showMessageDialog(KaviraChatRoom.this,
                            "خطا: " + ex.getMessage(),
                            "خطای کاویرا", JOptionPane.ERROR_MESSAGE);
                } finally {
                    sendButton.setEnabled(true);
                }
            }
        }.execute();
    }

    private void onClear(ActionEvent e) {
        int r = JOptionPane.showConfirmDialog(this,
                "همه‌ی پیام‌ها پاک شوند؟", "تأیید پاک‌سازی", JOptionPane.YES_NO_OPTION);
        if (r == JOptionPane.YES_OPTION) {
            chatService.clearHistory();
            reloadHistory();
        }
    }

    private void onSearch(ActionEvent e) {
        String q = JOptionPane.showInputDialog(this, "عبارت جستجو:");
        if (q == null || q.isBlank()) return;
        List<ChatMessage> results = chatService.search(q);
        renderMessages(results);
        statusLabel.setText("نتایج جستجو: " + PersianDigits.toPersian(String.valueOf(results.size())));
    }

    private void reloadHistory() {
        renderMessages(chatService.history());
    }

    private void renderMessages(List<ChatMessage> msgs) {
        StringBuilder html = new StringBuilder(
                "<html><body style='font-family:Tahoma;direction:rtl;'>");
        for (ChatMessage m : msgs) {
            String who = m.isUser() ? "شما" : "کاویرا";
            String color = m.isUser() ? "#0b57d0" : "#1a7f37";
            String time = PersianDate.toShamsi(m.createdAt());
            html.append("<p style='margin:6px 0;'>")
                    .append("<b style='color:").append(color).append(";'>")
                    .append(who).append("</b>")
                    .append(" <small style='color:#888;'>[").append(time).append("]</small><br>")
                    .append(escapeHtml(m.content()))
                    .append("</p><hr style='border:0;border-top:1px solid #eee;'>");
        }
        html.append("</body></html>");
        messageList.setText(html.toString());
        messageList.setCaretPosition(messageList.getDocument().getLength());
    }

    private String escapeHtml(String s) {
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\n", "<br>");
    }
    }

package com.kavira.ui;

import javax.swing.*;
import java.awt.*;

public class MainWindow extends JFrame {

    public MainWindow() {
        setTitle("🌾 Kavira — سامانه جامع");
        setSize(1280, 800);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setLocationRelativeTo(null);

        JPanel content = new JPanel(new BorderLayout());
        content.setBackground(new Color(248, 250, 252));

        // Header
        JPanel header = new JPanel();
        header.setBackground(new Color(26, 27, 75));
        header.setPreferredSize(new Dimension(1280, 70));
        JLabel title = new JLabel("🌾 KAVIRA — Enterprise Intelligence");
        title.setForeground(Color.WHITE);
        title.setFont(new Font("Tahoma", Font.BOLD, 24));
        header.add(title);

        // Body
        JPanel body = new JPanel();
        body.setBackground(new Color(248, 250, 252));
        body.add(new JLabel("Kavira is ready. Use 'web' mode for HTML dashboard."));

        content.add(header, BorderLayout.NORTH);
        content.add(body, BorderLayout.CENTER);

        setContentPane(content);
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new MainWindow().setVisible(true));
    }
}

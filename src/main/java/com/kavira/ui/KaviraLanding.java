package com.kavira.ui;

import javax.swing.*;
import java.awt.*;

public class KaviraLanding extends JFrame {

    public KaviraLanding() {
        setTitle("Kavira — Enterprise Intelligence");
        setSize(900, 600);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setLocationRelativeTo(null);
        setLayout(new BorderLayout());

        JPanel header = new JPanel();
        header.setBackground(new Color(26, 27, 75));
        header.setPreferredSize(new Dimension(900, 140));
        header.setLayout(new BoxLayout(header, BoxLayout.Y_AXIS));

        JLabel title = new JLabel("KAVIRA");
        title.setForeground(Color.WHITE);
        title.setFont(new Font("SansSerif", Font.BOLD, 42));
        title.setAlignmentX(Component.CENTER_ALIGNMENT);

        JLabel subtitle = new JLabel("Enterprise Intelligence Platform");
        subtitle.setForeground(new Color(168, 218, 220));
        subtitle.setFont(new Font("SansSerif", Font.PLAIN, 16));
        subtitle.setAlignmentX(Component.CENTER_ALIGNMENT);

        header.add(Box.createVerticalGlue());
        header.add(title);
        header.add(subtitle);
        header.add(Box.createVerticalGlue());

        JPanel body = new JPanel(new GridLayout(1, 3, 20, 20));
        body.setBackground(new Color(248, 250, 252));
        body.setBorder(BorderFactory.createEmptyBorder(30, 30, 30, 30));
        body.add(card("Search", "Smart search", "Find information quickly"));
        body.add(card("Data", "Analytics", "Explore your data"));
        body.add(card("Secure", "Security", "Manage access safely"));

        JPanel footer = new JPanel();
        footer.setBackground(new Color(26, 27, 75));
        footer.setPreferredSize(new Dimension(900, 50));
        JLabel copyright = new JLabel("© 2026 Kavira Contributors — Apache 2.0");
        copyright.setForeground(Color.WHITE);
        footer.add(copyright);

        add(header, BorderLayout.NORTH);
        add(body, BorderLayout.CENTER);
        add(footer, BorderLayout.SOUTH);
    }

    private JPanel card(String icon, String title, String description) {
        JPanel panel = new JPanel();
        panel.setBackground(Color.WHITE);
        panel.setBorder(BorderFactory.createCompoundBorder(
            BorderFactory.createLineBorder(new Color(226, 232, 240), 1),
            BorderFactory.createEmptyBorder(20, 20, 20, 20)
        ));
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));

        JLabel iconLabel = new JLabel(icon);
        iconLabel.setFont(new Font("SansSerif", Font.PLAIN, 24));
        iconLabel.setAlignmentX(Component.CENTER_ALIGNMENT);

        JLabel titleLabel = new JLabel(title);
        titleLabel.setFont(new Font("SansSerif", Font.BOLD, 18));
        titleLabel.setAlignmentX(Component.CENTER_ALIGNMENT);

        JLabel descriptionLabel = new JLabel(
            "<html><center>" + description + "</center></html>"
        );
        descriptionLabel.setFont(new Font("SansSerif", Font.PLAIN, 12));
        descriptionLabel.setForeground(Color.GRAY);
        descriptionLabel.setAlignmentX(Component.CENTER_ALIGNMENT);

        panel.add(Box.createVerticalGlue());
        panel.add(iconLabel);
        panel.add(Box.createRigidArea(new Dimension(0, 10)));
        panel.add(titleLabel);
        panel.add(Box.createRigidArea(new Dimension(0, 5)));
        panel.add(descriptionLabel);
        panel.add(Box.createVerticalGlue());
        return panel;
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new KaviraLanding().setVisible(true));
    }
}

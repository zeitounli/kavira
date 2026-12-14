"""Kavira's v2.0 GitHub Actions agent. It uses only the repository GITHUB_TOKEN."""

import os
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path

from github import Github
from github.GithubException import UnknownObjectException


TOKEN = os.getenv("GITHUB_TOKEN")
REPO_NAME = os.getenv("GITHUB_REPOSITORY")
EVENT = os.getenv("GITHUB_EVENT_NAME", "")
AGENT_VERSION = "2.0.0"

JAVA_LANDING_TEMPLATE = """package com.kavira.ui;

import javax.swing.*;
import java.awt.*;

/**
 * Kavira landing screen generated from an issue.
 */
public class KaviraLanding extends JFrame {

    public KaviraLanding() {
        setTitle("Kavira — Insight Library");
        setSize(900, 620);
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

        JLabel subtitle = new JLabel("Save, find, analyze, and export your knowledge");
        subtitle.setForeground(new Color(168, 218, 220));
        subtitle.setFont(new Font("SansSerif", Font.PLAIN, 16));
        subtitle.setAlignmentX(Component.CENTER_ALIGNMENT);

        header.add(Box.createVerticalGlue());
        header.add(title);
        header.add(subtitle);
        header.add(Box.createVerticalGlue());

        JPanel body = new JPanel(new GridLayout(2, 2, 16, 16));
        body.setBackground(new Color(248, 250, 252));
        body.setBorder(BorderFactory.createEmptyBorder(30, 30, 30, 30));
        body.add(card("Library", "SQLite storage", "Create and manage saved insights"));
        body.add(card("Search", "Smart search", "Find insights by title or content"));
        body.add(card("Analytics", "Usage overview", "See totals and category breakdowns"));
        body.add(card("Reports", "PDF export", "Share a portable insight report"));

        JPanel footer = new JPanel();
        footer.setBackground(new Color(26, 27, 75));
        footer.setPreferredSize(new Dimension(900, 50));
        JLabel copyright = new JLabel("Kavira agent v2.0 — generated changes require review");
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
"""


def gh():
    if not TOKEN:
        raise RuntimeError("GITHUB_TOKEN is required")
    if not REPO_NAME:
        raise RuntimeError("GITHUB_REPOSITORY is required")
    return Github(TOKEN).get_repo(REPO_NAME)


def timestamp():
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")


def issue_requests_java(issue):
    text = f"{issue.title}\n{issue.body or ''}".casefold()
    return any(
        word in text
        for word in (
            "java", "جاوا", "code", "کد", "design", "طراحی", "ui", "رابط", "صفحه",
            "feature", "قابلیت", "search", "analytics", "dashboard", "sqlite", "data",
            "export", "pdf", "report",
        )
    )


def add_existing_labels(repo, issue):
    title = issue.title.casefold()
    candidates = []
    if any(word in title for word in ("bug", "خطا", "مشکل")):
        candidates.append("bug")
    if any(word in title for word in ("feature", "قابلیت", "اضافه")):
        candidates.append("enhancement")

    for name in candidates:
        try:
            label = repo.get_label(name)
        except UnknownObjectException:
            print(f"Label {name!r} is not configured; skipping it")
            continue
        issue.add_to_labels(label.name)


def validate_java_source(source, class_name):
    with tempfile.TemporaryDirectory(prefix="kavira-java-check-") as temporary_dir:
        temporary_path = Path(temporary_dir)
        source_path = temporary_path / f"{class_name}.java"
        output_path = temporary_path / "classes"
        output_path.mkdir()
        source_path.write_text(source, encoding="utf-8")
        subprocess.run(
            [
                "javac",
                "--release",
                "17",
                "-encoding",
                "UTF-8",
                "-d",
                str(output_path),
                str(source_path),
            ],
            check=True,
        )


def create_java_pull_request(repo, issue):
    default_branch = repo.default_branch
    branch_name = f"agent/issue-{issue.number}"
    file_path = f"src/main/java/com/kavira/ui/KaviraIssue{issue.number}.java"
    class_name = f"KaviraIssue{issue.number}"
    code = JAVA_LANDING_TEMPLATE.replace("KaviraLanding", class_name)
    validate_java_source(code, class_name)

    existing_prs = repo.get_pulls(
        state="all",
        base=default_branch,
        head=f"{repo.owner.login}:{branch_name}",
    )
    existing_pr = next(iter(existing_prs), None)
    if existing_pr is not None:
        if existing_pr.state == "closed" and not existing_pr.merged:
            existing_pr.edit(state="open")
        return existing_pr.html_url

    try:
        repo.get_git_ref(f"heads/{branch_name}")
    except UnknownObjectException:
        base_sha = repo.get_branch(default_branch).commit.sha
        repo.create_git_ref(f"refs/heads/{branch_name}", base_sha)

    try:
        existing_file = repo.get_contents(file_path, ref=branch_name)
    except UnknownObjectException:
        repo.create_file(
            file_path,
            f"feat: add Java UI for issue #{issue.number}",
            code,
            branch=branch_name,
        )
    else:
        repo.update_file(
            file_path,
            f"feat: update Java UI for issue #{issue.number}",
            code,
            existing_file.sha,
            branch=branch_name,
        )

    pull = repo.create_pull(
        title=f"feat: add Java UI for issue #{issue.number}",
        body=(
            f"Adds a Java Swing feature proposal requested in #{issue.number}.\n\n"
            "Kavira v2.0 includes a persistent SQLite insight library, keyword search, "
            "category analytics, and PDF report export. This generated starter is a "
            "reviewable proposal; it does not change the default branch automatically.\n\n"
            f"Closes #{issue.number}"
        ),
        head=branch_name,
        base=default_branch,
    )
    return pull.html_url


def handle_issue():
    issue_number = os.getenv("ISSUE_NUMBER")
    if not issue_number:
        raise RuntimeError("ISSUE_NUMBER is required for the issues event")

    repo = gh()
    issue = repo.get_issue(int(issue_number))
    marker = f"<!-- kavira-agent:issue-{issue.number} -->"
    if any(marker in (comment.body or "") for comment in issue.get_comments()):
        print(f"Issue #{issue.number} was already handled")
        return

    add_existing_labels(repo, issue)
    message = (
        f"Hello! I am Kavira's automated GitHub agent. "
        f"I have recorded issue #{issue.number} for the maintainers.\n\n"
    )

    if issue_requests_java(issue):
        pull_url = create_java_pull_request(repo, issue)
        message += (
            f"A Java feature pull request was created or already exists: {pull_url}\n\n"
            "The generated code is proposed in a pull request and is not merged automatically."
        )
    else:
        message += "A maintainer will review the request."

    issue.create_comment(
        f"{message}\n\n{marker}\n\n*Automated by Kavira v{AGENT_VERSION} — {timestamp()}*"
    )


def handle_pr():
    pr_number = os.getenv("PR_NUMBER")
    if not pr_number:
        raise RuntimeError("PR_NUMBER is required for the pull_request_target event")

    repo = gh()
    pull = repo.get_pull(int(pr_number))
    marker = f"<!-- kavira-agent:pr-{pull.number} -->"
    if any(marker in (comment.body or "") for comment in pull.get_issue_comments()):
        print(f"PR #{pull.number} was already acknowledged")
        return

    pull.create_issue_comment(
        "Thanks for opening this pull request. This is an automated acknowledgement, "
        "not a code review or approval. Please request maintainer review. The Java "
        "build workflow can be run manually when needed."
        f"\n\n{marker}\n\n*Automated by Kavira v{AGENT_VERSION} — {timestamp()}*"
    )


def main():
    if EVENT == "issues":
        handle_issue()
    elif EVENT == "pull_request_target":
        handle_pr()
    else:
        raise RuntimeError(f"Unsupported GitHub event: {EVENT}")


if __name__ == "__main__":
    main()

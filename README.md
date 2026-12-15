# Kavira

Kavira is a Java 17 Swing application for managing and exploring insights. It
includes persistent SQLite storage, keyword search, category analytics, and PDF
report export. GitHub Actions acknowledge new issues and pull requests. When an
issue asks for Java/UI work, the issue workflow opens a branch and pull request
with a feature starter; generated code is never pushed directly to the default
branch.

## Requirements

- Java 17 or newer
- Maven 3.9 or newer

## Build and run

```bash
mvn verify
mvn exec:java
```

The application stores its SQLite database at `~/.kavira/insights.db`. The
dashboard supports creating, editing, deleting, and searching insights, with
category totals and PDF export.

## GitHub agent

The workflows in `.github/workflows/` run with the repository's automatically
provided `GITHUB_TOKEN`; no external API key is required.

- The v2.0 agent acknowledges new issues. Java/UI and feature requests also get
  a generated Java starter in a separate `agent/issue-N` branch and a pull
  request for review. The starter is compiled with Java 17 before the branch is
  created, and closed unmerged agent pull requests are reopened on retry.
- New pull requests receive an acknowledgement only. This is not a code review
  or approval; a maintainer must review and merge changes.
- Java sources are compiled by the build workflow on matching pushes; it can
  also be started manually with `workflow_dispatch`.

The issue workflow uses write access only to create its generated branch/PR and
respond to the issue. The pull-request workflow does not execute pull-request
code and has no repository content write permission. GitHub does not start
additional workflows for commits created with `GITHUB_TOKEN`, so the issue
workflow compiles its generated Java source before opening the pull request.


## 🤖 Supported AI Platforms

| Platform | Install |
|----------|---------|
| Claude Code | `claude plugin install kavira@kavira` |
| Cursor | Settings → Rules → Paste `AGENTS.md` |
| GitHub Copilot | Auto-detected via `com.github.copilot/instructions.md` |
| Gemini CLI | `gemini extension install https://github.com/zyvorai/kavira` |
| **DeepSeek** | Paste `SKILL.md` in System Prompt |
| Codex | `codex` + Read `AGENTS.md` |
| Devin | Connect repo + Read `SKILL.md` |
| OpenCode | `opencode` + Read `AGENTS.md` |
| ChatGPT | Copy-Paste `SKILL.md` |
| Claude.ai | Copy-Paste `SKILL.md` |
| Grok | Copy-Paste `SKILL.md` |
| Perplexity | Copy-Paste `SKILL.md` |

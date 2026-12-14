# Kavira

Kavira is a small Java 17 Swing application with GitHub Actions that acknowledge
new issues and pull requests. When an issue asks for Java/UI work, the issue
workflow opens a branch and pull request containing a starter screen; it never
pushes generated code directly to the default branch.

## Requirements

- Java 17 or newer
- Maven 3.9 or newer

## Build and run

```bash
mvn verify
java -cp target/classes com.kavira.ui.KaviraLanding
```

## GitHub agent

The workflows in `.github/workflows/` run with the repository's automatically
provided `GITHUB_TOKEN`; no external API key is required.

- New issues receive an automated acknowledgement. Issues mentioning Java, UI,
  design, code, or a page also get a generated Java starter in a separate
  `agent/issue-N` branch and a pull request for review. The starter is compiled
  with Java 17 before the branch is created.
- New pull requests receive an acknowledgement only. This is not a code review
  or approval; a maintainer must review and merge changes.
- Java sources are compiled by the build workflow on matching pushes; it can
  also be started manually with `workflow_dispatch`.

The issue workflow uses write access only to create its generated branch/PR and
respond to the issue. The pull-request workflow does not execute pull-request
code and has no repository content write permission. GitHub does not start
additional workflows for commits created with `GITHUB_TOKEN`, so the issue
workflow compiles its generated Java source before opening the pull request.

# 🚀 نصب Kavira

## روش ۱: برای توسعه‌دهنده

```bash
git clone https://github.com/zeitounli/kavira.git
cd kavira
mvn compile
mvn test
mvn exec:java -Dexec.args="web"
```

## روش ۲: برای ایجنت AI

### Claude Code
```bash
claude plugin marketplace add zeitounli/kavira
claude plugin install kavira@kavira
```

### Cursor
1. Cursor Settings → Rules
2. Paste AGENTS.md

### GitHub Copilot
`.github/copilot-instructions.md` auto-applied

### Gemini
```bash
gemini extension install https://github.com/zeitounli/kavira
```

## روش ۳: استفاده‌ی مستقیم

فقط فایل‌های `skills/*/SKILL.md` را در پروژه‌ی خود کپی کن.

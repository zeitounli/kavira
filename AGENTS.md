# AGENTS.md — Kavira

This file tells AI agents how to work with the Kavira repository.

## Project Overview
Kavira is a Persian-first data analysis platform built with Java 17 + Maven.

## Tech Stack
- Language: Java 17
- Build: Maven
- Database: SQLite (JDBC)
- PDF: iText 7 (Persian/RTL support)
- Web UI: HTML + Chart.js
- Desktop UI: Java Swing
- CI/CD: GitHub Actions
- Hosting: GitHub Pages

## Architecture

src/main/java/com/kavira/
├── Main.java
├── model/
├── data/
├── service/
├── ui/
└── web/

## Skills

1. kavira-data-analysis
2. kavira-persian-ux
3. kavira-report-generator

## How to work with this repo

### If you're an AI agent:
1. Read skills/*/SKILL.md before starting
2. Follow the Persian-first rules
3. Output format: action first, numbered steps, ≤ 5 items, one next step
4. Never add preamble like «Great question!»

### If you're a developer:
1. Clone: git clone https://github.com/zeitounli/kavira.git
2. Build: mvn compile
3. Test: mvn test
4. Generate HTML: mvn exec:java -Dexec.args="web"

## Common Commands

mvn compile
mvn test
mvn exec:java -Dexec.args="web"
mvn clean

## Data Schema

### Farmer
- nationalId — 10 digits with checksum
- firstName, lastName — Persian
- farmerType — حقیقی / حقوقی / مجازی
- province, city — Persian
- cropType — گندم / پسته / ...
- landArea — hectares (double)
- facilitiesStatus — بدون بدهی / تسهیلات فعال / ...

## Persian Rules
- UI text: Persian (RTL)
- Numbers: Persian in UI, English in code
- Dates: Shamsi
- Units: هکتار, تن, ریال
- Font: Vazirmatn

## Anti-Patterns

❌ Preamble like «Great question!»
❌ English in UI
❌ LTR for Persian
❌ Arial font
❌ Reports without date
❌ Lists > 5 items

## License
Apache 2.0


## DeepSeek Usage

To use Kavira with DeepSeek:

1. Copy the content of `skills/kavira-continuation/SKILL.md`
2. Open https://chat.deepseek.com
3. Paste into System Prompt (Settings → System Prompt)
4. Or paste into chat at the start of conversation

For API usage:
- Use `deepseek-chat` model
- Set `SKILL.md` as system message
- See `docs/DEEPSEEK.md` for full code

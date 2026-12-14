# Kavira — Copilot Instructions

For GitHub Copilot, use these rules:

## Persian First
- UI text: Persian (RTL)
- Numbers: Persian in UI, English in code
- Dates: Shamsi
- Units: هکتار, تن, ریال
- Font: Vazirmatn

## Architecture
src/main/java/com/kavira/
├── model/    → data classes
├── data/     → database
├── service/  → business logic
├── ui/       → Swing UI
└── web/      → HTML generator

## Anti-Patterns
❌ «Great question!» preamble
❌ English in UI
❌ LTR for Persian
❌ Arial font

## Full docs
See `AGENTS.md` and `skills/*/SKILL.md`

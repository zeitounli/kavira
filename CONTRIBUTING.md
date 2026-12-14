# 🤝 مشارکت در Kavira

## راه‌اندازی

```bash
git clone https://github.com/zeitounli/kavira.git
cd kavira
mvn compile
```

## استانداردها

- Java 17 — use var where obvious
- Persian-first — UI in Persian, code in English
- Tests — every feature needs a test
- Docs — update README and SKILL.md

## Commit

```
feat: add new skill
fix: correct RTL alignment
docs: update README
```

## PR

- Title: `feat: ...` or `fix: ...`
- Include test
- Update docs

## Skills

Every new skill needs:
- SKILL.md with YAML frontmatter
- name and description
- Rules + Anti-patterns
- Next step

## Anti-Patterns

- ❌ Preamble like «Great question!»
- ❌ English in UI
- ❌ LTR for Persian
- ❌ More than 5 items in lists

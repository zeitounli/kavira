# Kavira Instructions for GitHub Copilot

## Language
- UI text: Persian (RTL)
- Code comments: Persian or English
- Variable names: English (camelCase)
- Constants: UPPER_SNAKE_CASE

## Architecture
- Data: src/main/java/com/kavira/data/
- Models: src/main/java/com/kavira/model/
- Services: src/main/java/com/kavira/service/
- UI: src/main/java/com/kavira/ui/
- Web: src/main/java/com/kavira/web/

## Persian Rules
- All user-facing strings must be Persian
- Numbers: Persian in UI (۱۲۳), English in code (123)
- Dates: Shamsi format (1403/09/23)
- Units: هکتار, تن, ریال

## Common Patterns

### Search
List<Farmer> results = new FuzzySearchService().search(farmers, query, 60);

### PDF
PdfService.generateFarmerPdf(farmer, "output.pdf");

### HTML
HtmlGenerator.generate(Path.of("docs/index.html"));

## Anti-Patterns
- ❌ Preamble like «Great question!»
- ❌ English in UI
- ❌ LTR for Persian
- ❌ Arial font for Persian

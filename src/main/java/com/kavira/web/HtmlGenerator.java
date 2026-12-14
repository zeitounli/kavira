package com.kavira.web;

import com.kavira.data.DataGenerator;
import com.kavira.model.Farmer;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 🌐 تولید داشبورد HTML از داده‌های Java
 *
 * این کلاس HTML را با Chart.js تولید می‌کند.
 * خروجی در docs/index.html ذخیره می‌شود و GitHub Pages آن را منتشر می‌کند.
 */
public class HtmlGenerator {

    public static void generate(Path outputPath) throws IOException {
        List<Farmer> farmers = DataGenerator.generate(200);
        String html = buildHtml(farmers);
        if (outputPath.getParent() != null) {
            Files.createDirectories(outputPath.getParent());
        }
        Files.writeString(outputPath, html);
        System.out.println("✅ Generated: " + outputPath);
    }

    private static String buildHtml(List<Farmer> farmers) {
        int total = farmers.size();
        double totalArea = 0;
        Map<String, Integer> byProvince = new LinkedHashMap<>();
        Map<String, Integer> byCrop = new LinkedHashMap<>();
        Map<String, Integer> byStatus = new LinkedHashMap<>();

        for (Farmer f : farmers) {
            totalArea += f.getLandArea();
            if (f.getProvince() != null)
                byProvince.merge(f.getProvince(), 1, Integer::sum);
            if (f.getCropType() != null)
                byCrop.merge(f.getCropType(), 1, Integer::sum);
            if (f.getFacilitiesStatus() != null)
                byStatus.merge(f.getFacilitiesStatus(), 1, Integer::sum);
        }

        StringBuilder sb = new StringBuilder();
        sb.append("""
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>🌾 Kavira — داشبورد</title>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
<link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700&display=swap" rel="stylesheet">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Vazirmatn', Tahoma, sans-serif; background: #f8fafc; color: #0f172a; }
.header { background: linear-gradient(135deg, #1a1b4b 0%, #2563eb 100%); color: white; padding: 30px 40px; }
.header h1 { font-size: 32px; }
.header p { opacity: 0.85; margin-top: 6px; }
.container { max-width: 1400px; margin: 0 auto; padding: 30px 20px; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 30px; }
.card { background: white; padding: 25px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); border-right: 5px solid #2563eb; }
.card .label { color: #64748b; font-size: 14px; }
.card .value { font-size: 32px; font-weight: 700; color: #2563eb; margin-top: 8px; }
.card.green { border-right-color: #10b981; } .card.green .value { color: #10b981; }
.card.orange { border-right-color: #f59e0b; } .card.orange .value { color: #f59e0b; }
.charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 20px; margin-bottom: 30px; }
.chart-card { background: white; padding: 25px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.chart-card h3 { margin-bottom: 15px; font-size: 18px; }
.chart-card canvas { max-height: 280px; }
.section { background: white; padding: 25px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.section h2 { margin-bottom: 15px; font-size: 20px; color: #1a1b4b; }
table { width: 100%; border-collapse: collapse; font-size: 14px; }
th { background: #f1f5f9; padding: 12px; text-align: right; font-weight: 600; color: #475569; }
td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }
tr:hover { background: #f8fafc; }
.badge { padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; }
.badge.ok { background: #d1fae5; color: #065f46; }
.badge.warn { background: #fef3c7; color: #92400e; }
.badge.err { background: #fee2e2; color: #991b1b; }
.footer { text-align: center; padding: 30px; color: #64748b; font-size: 13px; }
</style>
</head>
<body>
<div class="header">
  <h1>🌾 KAVIRA — داشبورد مدیریتی</h1>
  <p>Enterprise Intelligence Platform • ۱۰۰٪ Java</p>
</div>
<div class="container">
  <div class="cards">
""");

        sb.append(card("👥 کل کشاورزان", String.format("%,d", total), ""));
        sb.append(card("🌾 مساحت کل", String.format("%,.0f هکتار", totalArea), "green"));
        sb.append(card("📊 استان‌ها", String.valueOf(byProvince.size()), ""));
        sb.append(card("🌱 انواع کشت", String.valueOf(byCrop.size()), "orange"));
        sb.append(card("📋 رکوردها", String.valueOf(farmers.size()), ""));

        sb.append("</div>\n<div class=\"charts\">\n");
        sb.append(chartBlock("c1", "📍 توزیع بر اساس استان", byProvince));
        sb.append(chartBlock("c2", "🌱 توزیع بر اساس کشت", byCrop));
        sb.append(chartBlock("c3", "💼 وضعیت تسهیلات", byStatus));
        sb.append("</div>\n");

        // جدول
        sb.append("<div class=\"section\"><h2>📋 پرونده‌های اخیر</h2><table>\n");
        sb.append("<thead><tr><th>کد ملی</th><th>نام</th><th>استان</th><th>شهر</th><th>کشت</th><th>مساحت</th><th>وضعیت</th></tr></thead><tbody>\n");

        int limit = Math.min(50, farmers.size());
        for (int i = 0; i < limit; i++) {
            Farmer f = farmers.get(i);
            sb.append("<tr>")
              .append("<td>").append(esc(f.getNationalId())).append("</td>")
              .append("<td>").append(esc(f.getFullName())).append("</td>")
              .append("<td>").append(esc(f.getProvince())).append("</td>")
              .append("<td>").append(esc(f.getCity())).append("</td>")
              .append("<td>").append(esc(f.getCropType())).append("</td>")
              .append("<td>").append(f.getLandArea()).append("</td>")
              .append("<td><span class=\"badge ").append(badgeClass(f.getFacilitiesStatus())).append("\">")
              .append(esc(f.getFacilitiesStatus())).append("</span></td>")
              .append("</tr>\n");
        }
        sb.append("</tbody></table></div>\n");

        // Chart.js
        sb.append("<script>\n");
        sb.append("const chartData = {\n");
        sb.append("  c1: ").append(toJson(byProvince)).append(",\n");
        sb.append("  c2: ").append(toJson(byCrop)).append(",\n");
        sb.append("  c3: ").append(toJson(byStatus)).append("\n");
        sb.append("};\n");
        sb.append("""
const palette = ['#2563eb','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899','#84cc16','#f97316','#6366f1'];
function makeChart(id, data) {
  const ctx = document.getElementById(id);
  if (!ctx) return;
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(data),
      datasets: [{
        data: Object.values(data),
        backgroundColor: Object.keys(data).map((_, i) => palette[i % palette.length]),
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
  });
}
makeChart('c1', chartData.c1);
makeChart('c2', chartData.c2);
makeChart('c3', chartData.c3);
</script>
<div class="footer">© 2026 Kavira Contributors — Apache 2.0</div>
</body>
</html>
""");
        return sb.toString();
    }

    private static String card(String label, String value, String cls) {
        return "    <div class=\"card " + cls + "\">\n" +
               "      <div class=\"label\">" + label + "</div>\n" +
               "      <div class=\"value\">" + value + "</div>\n" +
               "    </div>\n";
    }

    private static String chartBlock(String id, String title, Map<String, Integer> data) {
        return "  <div class=\"chart-card\">\n" +
               "    <h3>" + title + "</h3>\n" +
               "    <canvas id=\"" + id + "\"></canvas>\n" +
               "  </div>\n";
    }

    private static String toJson(Map<String, Integer> data) {
        StringBuilder sb = new StringBuilder("{");
        boolean first = true;
        for (Map.Entry<String, Integer> e : data.entrySet()) {
            if (!first) sb.append(",");
            sb.append("\"").append(esc(e.getKey())).append("\":").append(e.getValue());
            first = false;
        }
        sb.append("}");
        return sb.toString();
    }

    private static String esc(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }

    private static String badgeClass(String status) {
        if (status == null) return "warn";
        if (status.contains("بدون بدهی") || status.contains("فعال")) return "ok";
        if (status.contains("معوق") || status.contains("رد") || status.contains("خشکسالی")) return "err";
        return "warn";
    }
              }

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/knowledge") {
      if (request.method === "GET") return await handleKnowledgeGet(env, cors);
      if (request.method === "POST") return await handleKnowledgePost(request, env, cors);
      return new Response("Method not allowed", { status: 405, headers: cors });
    }

    if (path === "/history") {
      if (request.method === "GET") return await handleHistoryGet(env, cors);
      if (request.method === "POST") return await handleHistoryPost(request, env, cors);
      return new Response("Method not allowed", { status: 405, headers: cors });
    }

    if (path === "/asb-test") {
      return await handleAsbTest(env, cors);
    }

    // === مسیر جدید: لیست مسابقات (racecards) ===
    if (path === "/asb/racecards") {
      return await handleAsbRacecards(env, cors);
    }

    if (path.startsWith("/asb/horse-raw/")) {
      const horseId = path.split("/asb/horse-raw/")[1];
      return await handleAsbHorseRaw(horseId, env, cors);
    }

    if (path.startsWith("/asb/horse/")) {
      const horseId = path.split("/asb/horse/")[1];
      return await handleAsbHorse(horseId, env, cors);
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: cors });
    }

    try {
      const body = await request.json();
      const question = body.question || "";
      const knowledge = body.knowledge || [];
      const history = body.history || [];
      const requestedModel = body.model || "openai/gpt-oss-120b";

      if (!question.trim()) {
        return new Response(JSON.stringify({ error: "سؤال خالی است" }), {
          status: 400,
          headers: { ...cors, "Content-Type": "application/json" }
        });
      }

      const apiKey = env.GROQ_API_KEY;
      if (!apiKey) {
        return new Response(JSON.stringify({ error: "GROQ_API_KEY تنظیم نشده" }), {
          status: 500,
          headers: { ...cors, "Content-Type": "application/json" }
        });
      }

      let knowledgeText = "";
      if (Array.isArray(knowledge) && knowledge.length > 0) {
        knowledgeText =
          "\n\n--- دانش سازمانی موجود (از پرونده‌های Kavira) ---\n" +
          knowledge.map((k, i) => `[${i + 1}] ${k}`).join("\n") +
          "\n--- پایان دانش ---";
      }

      const systemPrompt =
        "You are Kavira, a Persian enterprise intelligence assistant.\n" +
        "CRITICAL RULES:\n" +
        "1. Always respond in Persian.\n" +
        "2. Use ONLY the knowledge provided below and the conversation history to answer. Do NOT invent or fabricate any facts, names, dates, addresses, phone numbers, certificates, or details that are not explicitly present in the provided knowledge or history.\n" +
        "3. If the knowledge is empty or does not contain enough information to answer the question, say clearly: «در دانش موجود اطلاعات کافی برای پاسخ به این سؤال وجود ندارد.» and ask the user to add the relevant data.\n" +
        "4. If the user asks about something not covered by the knowledge, do not guess. State that the information is not in the knowledge base.\n" +
        "5. Never add extra sections, tables, or details beyond what the knowledge contains. Keep the answer faithful to the source." +
        knowledgeText;

      const messages = [{ role: "system", content: systemPrompt }];
      if (Array.isArray(history)) {
        for (const h of history) {
          if (!h || !h.text) continue;
          const role = h.role === "assistant" ? "assistant" : "user";
          messages.push({ role, content: String(h.text) });
        }
      }
      messages.push({ role: "user", content: question });

      const MODELS_FALLBACK = [
        requestedModel,
        "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
        "llama-3.3-70b-versatile",
        "llama-3.1-8b-instant",
        "qwen/qwen3-32b",
        "meta-llama/llama-4-scout-17b-16e-instruct",
        "gemma2-9b-it"
      ];
      const uniqueModels = [...new Set(MODELS_FALLBACK.filter(Boolean))];

      let successData = null, usedModel = null, allErrors = [];

      for (const tryModel of uniqueModels) {
        try {
          const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Authorization": "Bearer " + apiKey,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: tryModel,
              messages: messages,
              temperature: 0.2,
              max_tokens: 2048
            })
          });
          const data = await res.json();
          if (res.ok) { successData = data; usedModel = tryModel; break; }
          allErrors.push({ model: tryModel, status: res.status, code: data?.error?.code || "unknown", message: data?.error?.message || "unknown" });
        } catch (e) {
          allErrors.push({ model: tryModel, status: 0, code: "network", message: e.message });
        }
      }

      if (!successData) {
        return new Response(JSON.stringify({ error: "همه‌ی مدل‌ها با خطا مواجه شدند. لطفاً کمی صبر کنید یا بعداً دوباره تلاش کنید.", details: allErrors }), {
          status: 503,
          headers: { ...cors, "Content-Type": "application/json" }
        });
      }

      const answer = successData.choices?.[0]?.message?.content || "(پاسخی دریافت نشد)";

      return new Response(JSON.stringify({ answer, model: usedModel }), {
        status: 200,
        headers: { ...cors, "Content-Type": "application/json" }
      });

    } catch (e) {
      return new Response(JSON.stringify({ error: "خطای سرور: " + e.message }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }
  }
};

// --- توابع GitHub ---
async function githubFetch(env, path, options = {}) {
  const repo = env.GITHUB_REPO || "zeitounli/kavira";
  const branch = env.GITHUB_BRANCH || "main";
  const token = env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN تنظیم نشده");
  const apiUrl = `https://api.github.com/repos/${repo}/contents/${path}?ref=${branch}`;
  return await fetch(apiUrl, {
    ...options,
    headers: {
      "Authorization": "Bearer " + token,
      "Accept": "application/vnd.github+json",
      "User-Agent": "Kavira-Worker",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.headers || {})
    }
  });
}

function base64ToUtf8(base64) {
  const binary = atob(base64.replace(/\n/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder("utf-8").decode(bytes);
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

// --- توابع دانش ---
async function handleKnowledgeGet(env, cors) {
  try {
    const res = await githubFetch(env, "docs/k2.json", { method: "GET" });
    if (res.status === 404) {
      return new Response(JSON.stringify({ version: 1, items: [] }), {
        status: 200, headers: { ...cors, "Content-Type": "application/json" }
      });
    }
    if (!res.ok) {
      const err = await res.text();
      return new Response(JSON.stringify({ error: "GitHub GET failed", details: err }), {
        status: res.status, headers: { ...cors, "Content-Type": "application/json" }
      });
    }
    const data = await res.json();
    return new Response(base64ToUtf8(data.content), {
      status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" }
    });
  }
}

async function handleKnowledgePost(request, env, cors) {
  try {
    const body = await request.json();
    const items = body.items || [];
    let sha = null;
    try {
      const existing = await githubFetch(env, "docs/k2.json", { method: "GET" });
      if (existing.ok) { const existingData = await existing.json(); sha = existingData.sha; }
    } catch (e) {}
    const payload = { version: 1, updatedAt: new Date().toISOString(), items: items };
    const encoded = utf8ToBase64(JSON.stringify(payload, null, 2));
    const putBody = {
      message: "docs: update k2.json from Kavira Chat",
      content: encoded,
      branch: env.GITHUB_BRANCH || "main"
    };
    if (sha) putBody.sha = sha;
    const putRes = await githubFetch(env, "docs/k2.json", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(putBody)
    });
    if (!putRes.ok) {
      const err = await putRes.text();
      return new Response(JSON.stringify({ error: "GitHub PUT failed", details: err }), {
        status: putRes.status, headers: { ...cors, "Content-Type": "application/json" }
      });
    }
    return new Response(JSON.stringify({ ok: true, count: items.length }), {
      status: 200, headers: { ...cors, "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" }
    });
  }
}

// --- توابع تاریخچه ---
async function handleHistoryGet(env, cors) {
  try {
    const res = await githubFetch(env, "docs/history.json", { method: "GET" });
    if (res.status === 404) {
      return new Response(JSON.stringify({ version: 1, items: [] }), {
        status: 200, headers: { ...cors, "Content-Type": "application/json" }
      });
    }
    if (!res.ok) {
      const err = await res.text();
      return new Response(JSON.stringify({ error: "GitHub GET failed", details: err }), {
        status: res.status, headers: { ...cors, "Content-Type": "application/json" }
      });
    }
    const data = await res.json();
    return new Response(base64ToUtf8(data.content), {
      status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" }
    });
  }
}

async function handleHistoryPost(request, env, cors) {
  try {
    const body = await request.json();
    const items = body.items || [];
    let sha = null;
    try {
      const existing = await githubFetch(env, "docs/history.json", { method: "GET" });
      if (existing.ok) { const existingData = await existing.json(); sha = existingData.sha; }
    } catch (e) {}
    const payload = { version: 1, updatedAt: new Date().toISOString(), items: items };
    const encoded = utf8ToBase64(JSON.stringify(payload, null, 2));
    const putBody = {
      message: "docs: update history.json from Kavira Chat",
      content: encoded,
      branch: env.GITHUB_BRANCH || "main"
    };
    if (sha) putBody.sha = sha;
    const putRes = await githubFetch(env, "docs/history.json", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(putBody)
    });
    if (!putRes.ok) {
      const err = await putRes.text();
      return new Response(JSON.stringify({ error: "GitHub PUT failed", details: err }), {
        status: putRes.status, headers: { ...cors, "Content-Type": "application/json" }
      });
    }
    return new Response(JSON.stringify({ ok: true, count: items.length }), {
      status: 200, headers: { ...cors, "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...cors, "Content-Type": "application/json" }
    });
  }
}

// --- تست API اسب‌دوانی (نسخه‌ی گسترده برای Next.js) ---
async function handleAsbTest(env, cors) {
  // اول صفحه‌ی racecards را بگیر و buildId را استخراج کن
  let buildId = null;
  let pageStatus = null;
  let pageHtmlPreview = "";
  try {
    const pageRes = await fetch("https://asbdavani.app/racecards", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml",
        "Accept-Language": "fa-IR,fa;q=0.9"
      }
    });
    pageStatus = pageRes.status;
    const pageHtml = await pageRes.text();
    pageHtmlPreview = pageHtml.substring(0, 1500);
    // پیدا کردن buildId در HTML
    const bidMatch = pageHtml.match(/"buildId"\s*:\s*"([^"]+)"/);
    if (bidMatch) buildId = bidMatch[1];
    // یا از مسیر _next/static
    if (!buildId) {
      const staticMatch = pageHtml.match(/\/_next\/static\/([a-zA-Z0-9_-]+)\//);
      if (staticMatch) buildId = staticMatch[1];
    }
  } catch (e) {
    pageHtmlPreview = "ERROR: " + e.message;
  }

  const endpoints = [
    "https://asbdavani.app/api/racecards",
    "https://asbdavani.app/api/races",
    "https://asbdavani.app/api/v1/racecards",
    "https://asbdavani.app/api/v1/races",
    "https://asbdavani.app/api/horses",
    "https://asbdavani.app/api/racecard",
    "https://asbdavani.app/api/race-cards",
    "https://asbdavani.app/api/current-races",
    "https://asbdavani.app/api/today-races",
    ...(buildId ? [
      `https://asbdavani.app/_next/data/${buildId}/racecards.json`,
      `https://asbdavani.app/_next/data/${buildId}/fa/racecards.json`,
      `https://asbdavani.app/_next/data/${buildId}/index.json`
    ] : [])
  ];

  const results = [];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
          "Accept": "application/json, text/html, */*",
          "Accept-Language": "fa-IR,fa;q=0.9"
        }
      });
      const text = await res.text();
      let preview = text.substring(0, 400);
      let isJson = false;
      try { JSON.parse(text); isJson = true; } catch (e) {}
      results.push({
        url,
        status: res.status,
        isJson,
        size: text.length,
        preview
      });
    } catch (e) {
      results.push({ url, status: 0, error: e.message });
    }
  }
  return new Response(JSON.stringify({ buildId, pageStatus, pageHtmlPreview, results }, null, 2), {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
}

// --- استخراج لیست مسابقات (racecards) ---
async function handleAsbRacecards(env, cors) {
  try {
    // تلاش برای دریافت HTML صفحه‌ی racecards
    const res = await fetch("https://asbdavani.app/racecards", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml",
        "Accept-Language": "fa-IR,fa;q=0.9,en;q=0.8"
      }
    });

    if (!res.ok) {
      return new Response(JSON.stringify({
        error: "خطا در دریافت صفحه‌ی racecards",
        status: res.status
      }), {
        status: res.status,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }

    const html = await res.text();
    const horses = [];
    const seen = new Set();

    // 1) استخراج لینک‌های مستقیم اسب: /performance/horses/{id}
    const horseRegex = /\/performance\/horses\/([a-zA-Z0-9]+)/g;
    let match;
    while ((match = horseRegex.exec(html)) !== null) {
      const id = match[1];
      if (!seen.has(id)) {
        seen.add(id);
        horses.push({
          horseId: id,
          horseName: "",
          allText: ""
        });
      }
    }

    // 2) اگر لینک مستقیم پیدا نشد، تلاش برای استخراج از JSON درون صفحه (__NEXT_DATA__ و مشابه)
    if (horses.length === 0) {
      const jsonMatches = [
        /<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/,
        /<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/
      ];
      for (const re of jsonMatches) {
        const jm = html.match(re);
        if (jm) {
          try {
            const jsonData = JSON.parse(jm[1]);
            const found = extractHorsesFromJson(jsonData, seen);
            if (found.length > 0) {
              horses.push(...found);
              break;
            }
          } catch (e) {}
        }
      }
    }

    // 3) اگر باز هم چیزی پیدا نشد، تلاش برای استخراج نام اسب‌ها از HTML به صورت عمومی
    if (horses.length === 0) {
      const attrRegex = /data-(?:horse-)?id="([a-zA-Z0-9]{10,})"/g;
      let am;
      while ((am = attrRegex.exec(html)) !== null) {
        const id = am[1];
        if (!seen.has(id)) {
          seen.add(id);
          horses.push({ horseId: id, horseName: "", allText: "" });
        }
      }
    }

    const note = horses.length === 0
      ? "صفحه‌ی racecards احتمالاً با JavaScript رندر می‌شود و لینک اسب در HTML اولیه وجود ندارد. باید API داخلی asbdavani پیدا شود."
      : `لیست اسب‌ها با موفقیت استخراج شد (${horses.length} مورد).`;

    return new Response(JSON.stringify({
      horses,
      count: horses.length,
      note
    }, null, 2), {
      status: 200,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
    });

  } catch (e) {
    return new Response(JSON.stringify({
      error: "خطای استخراج: " + e.message
    }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" }
    });
  }
}

// --- تابع کمکی: جستجوی بازگشتی برای یافتن اسب‌ها در JSON ---
function extractHorsesFromJson(obj, seen) {
  const result = [];
  if (!obj || typeof obj !== "object") return result;

  if (Array.isArray(obj)) {
    for (const item of obj) {
      result.push(...extractHorsesFromJson(item, seen));
    }
  } else {
    const id = obj.id || obj.horseId || obj.horse_id;
    const name = obj.name || obj.horseName || obj.horse_name;
    if (id && name && typeof id === "string" && id.length >= 10) {
      if (!seen.has(id)) {
        seen.add(id);
        result.push({ horseId: id, horseName: name, allText: "" });
      }
    }
    for (const key of Object.keys(obj)) {
      result.push(...extractHorsesFromJson(obj[key], seen));
    }
  }
  return result;
}

// --- استخراج HTML خام بخش بالای صفحه (برای دیباگ) ---
async function handleAsbHorseRaw(horseId, env, cors) {
  try {
    const res = await fetch(`https://asbdavani.app/performance/horses/${horseId}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        "Accept": "text/html"
      }
    });
    const html = await res.text();
    const tableStart = html.indexOf("<table");
    const topHtml = tableStart > 0 ? html.substring(0, tableStart) : html.substring(0, 50000);
    return new Response(topHtml.substring(0, 30000), {
      status: 200,
      headers: { ...cors, "Content-Type": "text/html; charset=utf-8" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" }
    });
  }
}

// --- استخراج داده‌های اسب (نسخه‌ی کامل با plainText) ---
async function handleAsbHorse(horseId, env, cors) {
  try {
    const pageUrl = `https://asbdavani.app/performance/horses/${horseId}`;
    const res = await fetch(pageUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml",
        "Accept-Language": "fa-IR,fa;q=0.9,en;q=0.8"
      }
    });

    if (!res.ok) {
      return new Response(JSON.stringify({
        error: "صفحه‌ی اسب یافت نشد",
        status: res.status,
        horseId
      }), {
        status: res.status,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }

    const html = await res.text();

    const plainText = html
      .replace(/<script[\s\S]*?<\/script>/g, " ")
      .replace(/<style[\s\S]*?<\/style>/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/\s+/g, " ")
      .trim();

    const horseData = {
      id: horseId,
      url: pageUrl,
      name: "",
      age: null,
      gender: "",
      breed: "",
      sire: "",
      ratings: {},
      stats: {},
      races: [],
      extractedAt: new Date().toISOString()
    };

    const nameMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    if (nameMatch) horseData.name = nameMatch[1].replace(/<[^>]+>/g, "").trim();

    const ageGenderBreedMatch = plainText.match(/(\d+)\s*ساله\s*(نریان|مادیان|اخته)\s*([^\s]+)/);
    if (ageGenderBreedMatch) {
      horseData.age = parseInt(ageGenderBreedMatch[1]);
      horseData.gender = ageGenderBreedMatch[2];
      horseData.breed = ageGenderBreedMatch[3];
    } else {
      const ageMatchFa = plainText.match(/([۰-۹0-9]+)\s*ساله/);
      if (ageMatchFa) {
        const ageStr = ageMatchFa[1].replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
        horseData.age = parseInt(ageStr);
      }
      const genderMatchFa = plainText.match(/(نریان|مادیان|اخته)/);
      if (genderMatchFa) horseData.gender = genderMatchFa[1];
    }

    const sireMatch = plainText.match(/سیلمی\s+([^\s]+)/);
    if (sireMatch) horseData.sire = sireMatch[1].trim();

    const ratingPatterns = [
      { key: "1200m", regex: /ریتینگ\s*[۱1]۲۰۰\s*متر\s+(\d+)/ },
      { key: "distance", regex: /ریتینگ\s*مسافت\s+(\d+)/ },
      { key: "1000m", regex: /ریتینگ\s*[۱1]۰۰۰\s*متر\s+(\d+)/ }
    ];
    for (const { key, regex } of ratingPatterns) {
      const m = plainText.match(regex);
      if (m) horseData.ratings[key] = parseInt(m[1]);
    }

    const statsPatterns = {
      starts: /تعداد استارت\s+(\d+)/,
      first: /مقام اول\s+(\d+)/,
      second: /مقام دوم\s+(\d+)/,
      third: /مقام سوم\s+(\d+)/,
      bestRating: /بهترین ریتینگ\s+(\d+)/
    };
    for (const [key, regex] of Object.entries(statsPatterns)) {
      const m = plainText.match(regex);
      if (m) horseData.stats[key] = parseInt(m[1]);
    }

    const races = [];
    const trRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/g;
    let trMatch;

    while ((trMatch = trRegex.exec(html)) !== null) {
      const trContent = trMatch[1];
      const tdRegex = /<td[^>]*>([\s\S]*?)<\/td>/g;
      const cells = [];
      let tdMatch;
      while ((tdMatch = tdRegex.exec(trContent)) !== null) {
        let text = tdMatch[1]
          .replace(/<[^>]+>/g, " ")
          .replace(/&nbsp;/g, " ")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/\s+/g, " ")
          .trim();
        cells.push(text);
      }

      if (cells.length >= 7) {
        const isHeader = cells.some(c => c.includes("میدان مسابقه") || c.includes("چابکسوار") || c === "کلاس");
        if (isHeader) continue;

        let race = {
          matchInfo: cells[0] || "",
          className: cells[1] || "",
          owner: cells[2] || "",
          trainer: cells[3] || "",
          jockey: "",
          distance: "",
          weight: "",
          position: "",
          doping: "",
          time: "",
          ior: "",
          video: ""
        };

        let idx = 4;
        if (idx < cells.length && cells[idx] && !/^[\d.,]+$/.test(cells[idx]) && !cells[idx].includes(":")) {
          race.jockey = cells[idx];
          idx++;
        }
        if (idx < cells.length && /^\d{3,4}$/.test(cells[idx])) {
          race.distance = cells[idx];
          idx++;
        }
        if (idx < cells.length && /^\d{2}(\.\d+)?$/.test(cells[idx])) {
          race.weight = cells[idx];
          idx++;
        }
        if (idx < cells.length && (cells[idx].includes("/") || cells[idx].includes("\\"))) {
          race.position = cells[idx];
          idx++;
        }
        if (idx < cells.length && (cells[idx] === "" || cells[idx] === "-")) {
          race.doping = cells[idx];
          idx++;
        }
        if (idx < cells.length && /\d+:\d+/.test(cells[idx])) {
          race.time = cells[idx];
          idx++;
        }
        if (idx < cells.length && /^\d{2,3}$/.test(cells[idx])) {
          race.ior = cells[idx];
          idx++;
        }

        races.push(race);
      }
    }

    horseData.races = races;
    horseData.racesCount = races.length;

    return new Response(JSON.stringify(horseData, null, 2), {
      status: 200,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
    });

  } catch (e) {
    return new Response(JSON.stringify({
      error: "خطای استخراج: " + e.message,
      horseId
    }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" }
    });
  }
}

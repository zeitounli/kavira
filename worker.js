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

// --- تست API اسب‌دوانی ---
async function handleAsbTest(env, cors) {
  const endpoints = [
    "https://asbdavani.app/api/races",
    "https://asbdavani.app/api/racecards",
    "https://asbdavani.app/api/horses",
    "https://asbdavani.app/api/v1/races",
    "https://asbdavani.app/api/performance/horses/cm9zvqgg5029do401lxoa0k07",
    "https://asbdavani.app/api/horses/cm9zvqgg5029do401lxoa0k07"
  ];
  const results = [];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; KaviraBot/1.0)",
          "Accept": "application/json, text/html"
        }
      });
      const text = await res.text();
      let preview = text.substring(0, 300);
      let isJson = false;
      try { JSON.parse(text); isJson = true; } catch (e) {}
      results.push({ url, status: res.status, isJson, preview });
    } catch (e) {
      results.push({ url, status: 0, error: e.message });
    }
  }
  return new Response(JSON.stringify(results, null, 2), {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json" }
  });
}

// --- استخراج HTML خام (برای دیباگ) ---
async function handleAsbHorseRaw(horseId, env, cors) {
  try {
    const res = await fetch(`https://asbdavani.app/performance/horses/${horseId}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        "Accept": "text/html"
      }
    });
    const html = await res.text();
    // بخش بالای صفحه (قبل از <table>) را برگردان
    const tableStart = html.indexOf("<table");
    const topHtml = tableStart > 0 ? html.substring(0, tableStart) : html.substring(0, 50000);
    return new Response(topHtml, {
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

// --- استخراج داده‌های اسب (نسخه‌ی کامل و دقیق) ---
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

    // === نام ===
    const nameMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    if (nameMatch) horseData.name = nameMatch[1].replace(/<[^>]+>/g, "").trim();

    // === سن، جنسیت، نژاد (با پشتیبانی از ارقام فارسی و انگلیسی) ===
    const ageGenderBreedMatch = html.match(/([۰-۹0-9]+)\s*ساله\s*(نریان|مادیان|اخته)\s*([^\s<]+)/);
    if (ageGenderBreedMatch) {
      // تبدیل ارقام فارسی به انگلیسی
      const ageStr = ageGenderBreedMatch[1].replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
      horseData.age = parseInt(ageStr);
      horseData.gender = ageGenderBreedMatch[2];
      horseData.breed = ageGenderBreedMatch[3];
    }

    // === سیلمی ===
    const sireMatch = html.match(/سیلمی[\s\S]{0,200}?<[^>]*>([^<]+)</);
    if (sireMatch) horseData.sire = sireMatch[1].trim();

    // === ریتینگ‌ها (با پشتیبانی از ارقام فارسی) ===
    const ratingPatterns = [
      { key: "1200m", regex: /ریتینگ\s*[۱1][۲2]۰۰\s*متر[\s\S]{0,150}?([۰-۹0-9]+)/ },
      { key: "distance", regex: /ریتینگ\s*مسافت[\s\S]{0,150}?([۰-۹0-9]+)/ },
      { key: "1000m", regex: /ریتینگ\s*[۱1]۰۰۰\s*متر[\s\S]{0,150}?([۰-۹0-9]+)/ }
    ];
    for (const { key, regex } of ratingPatterns) {
      const m = html.match(regex);
      if (m) {
        const val = m[1].replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
        horseData.ratings[key] = parseInt(val);
      }
    }

    // === آمار ===
    const startsMatch = html.match(/تعداد استارت[\s\S]{0,150}?([۰-۹0-9]+)/);
    if (startsMatch) horseData.stats.starts = parseInt(startsMatch[1].replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

    const firstMatch = html.match(/مقام اول[\s\S]{0,80}?([۰-۹0-9]+)/);
    if (firstMatch) horseData.stats.first = parseInt(firstMatch[1].replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

    const secondMatch = html.match(/مقام دوم[\s\S]{0,80}?([۰-۹0-9]+)/);
    if (secondMatch) horseData.stats.second = parseInt(secondMatch[1].replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

    const thirdMatch = html.match(/مقام سوم[\s\S]{0,80}?([۰-۹0-9]+)/);
    if (thirdMatch) horseData.stats.third = parseInt(thirdMatch[1].replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

    const bestRatingMatch = html.match(/بهترین ریتینگ[\s\S]{0,80}?([۰-۹0-9]+)/);
    if (bestRatingMatch) horseData.stats.bestRating = parseInt(bestRatingMatch[1].replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

    // === استخراج ردیف‌های جدول ===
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

        // ساختار واقعی ردیف:
        // cells[0] = میدان مسابقه (مثلاً "هفته 5 گنبدکاووس...")
        // cells[1] = کلاس (مثلاً "کلاس5(75-61)") — اگر خالی باشد، یعنی میدان مسابقه در این ستون است
        // cells[2] = مالک
        // cells[3] = مربی
        // cells[4] = چابکسوار (اگر غیرعدد باشد) یا مسافت (اگر عدد باشد)
        // ...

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

        // اگر cells[1] خالی یا شبیه میدان مسابقه است (نه کلاس)، یعنی ستون کلاس خالی است
        const isClassEmpty = !cells[1] || !cells[1].includes("کلاس") && !cells[1].includes("مبتدی") && !cells[1].includes("نویس") && !cells[1].includes("میدن");
        
        if (isClassEmpty) {
          // در این حالت، cells[0] = میدان مسابقه، cells[1] = کلاس (که خالی است)
          // بقیه سلول‌ها یک خانه جلوتر هستند
          race.matchInfo = cells[0] || "";
          race.className = cells[1] || "";
          race.owner = cells[2] || "";
          race.trainer = cells[3] || "";
          race.jockey = cells[4] || "";
          race.distance = cells[5] || "";
          race.weight = cells[6] || "";
          race.position = cells[7] || "";
          race.doping = cells[8] || "";
          race.time = cells[9] || "";
          race.ior = cells[10] || "";
        } else {
          // حالت عادی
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

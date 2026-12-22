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

    if (path === "/asb/graphql-test") {
      return await handleAsbGraphqlTest(env, cors);
    }

    if (path === "/asb/graphql-query") {
      return await handleAsbGraphqlQuery(env, cors);
    }

    if (path === "/asb/graphql-discover") {
      return await handleAsbGraphqlDiscover(env, cors);
    }

    if (path === "/asb/graphql-weeks") {
      return await handleAsbGraphqlWeeks(env, cors);
    }

    // === مسیر جدید: تست raceCardWeeks با Enum صحیح ===
    if (path === "/asb/graphql-weeks2") {
      return await handleAsbGraphqlWeeks2(env, cors);
    }

    if (path === "/asb/js-chunks") {
      return await handleAsbJsChunks(env, cors);
    }

    if (path.startsWith("/asb/archive-test/")) {
      const date = path.split("/asb/archive-test/")[1];
      return await handleAsbArchiveRsc(env, cors, date);
    }

    if (path === "/asb/racecards") {
      return await handleAsbRacecards(env, cors);
    }

    if (path.startsWith("/asb/horse-rsc/")) {
      const horseId = path.split("/asb/horse-rsc/")[1];
      return await handleAsbHorseRsc(horseId, env, cors);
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
  const results = {};
  try {
    const pageRes = await fetch("https://asbdavani.app/racecards", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml",
        "Accept-Language": "fa-IR,fa;q=0.9"
      }
    });
    const html = await pageRes.text();
    results.pageStatus = pageRes.status;
    results.htmlSize = html.length;

    const rscRegex = /self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g;
    const rscChunks = [];
    let m;
    while ((m = rscRegex.exec(html)) !== null) {
      let chunk = m[1];
      try { chunk = JSON.parse('"' + chunk + '"'); } catch (e) {}
      rscChunks.push(chunk);
    }
    const fullRsc = rscChunks.join("\n");
    results.rscChunkCount = rscChunks.length;
    results.rscTotalSize = fullRsc.length;

    const idRegex = /"id"\s*:\s*"([a-z0-9]{15,30})"/g;
    const ids = [];
    let im;
    while ((im = idRegex.exec(fullRsc)) !== null) {
      ids.push(im[1]);
    }
    results.foundIds = [...new Set(ids)].slice(0, 30);

    const horseContexts = [];
    const horseCtxRegex = /.{0,80}horse.{0,80}/gi;
    let hc;
    while ((hc = horseCtxRegex.exec(fullRsc)) !== null && horseContexts.length < 30) {
      horseContexts.push(hc[0]);
    }
    results.horseContexts = horseContexts;

    const raceContexts = [];
    const raceCtxRegex = /.{0,80}race.{0,80}/gi;
    let rc;
    while ((rc = raceCtxRegex.exec(fullRsc)) !== null && raceContexts.length < 30) {
      raceContexts.push(rc[0]);
    }
    results.raceContexts = raceContexts;

    const persianRegex = /[\u0600-\u06FF]{3,}/g;
    const persianTexts = [...new Set((fullRsc.match(persianRegex) || []))].slice(0, 50);
    results.persianTexts = persianTexts;

    results.horseChunks = rscChunks
      .filter(c => /horse/i.test(c))
      .slice(0, 5)
      .map(c => c.substring(0, 500));

    const perfRegex = /performance\/horses[^"'\\\s]*/g;
    results.foundPerformanceLinks = [...new Set((fullRsc.match(perfRegex) || []))].slice(0, 30);

    results.rscTail = fullRsc.substring(Math.max(0, fullRsc.length - 3000));

    results.persianChunks = rscChunks
      .filter(c => /اسب/.test(c))
      .slice(0, 3)
      .map(c => c.substring(0, 600));

  } catch (e) {
    results.error = e.message;
  }

  return new Response(JSON.stringify(results, null, 2), {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
}

// --- تست GraphQL endpoint ---
async function handleAsbGraphqlTest(env, cors) {
  const results = { tests: [] };

  const tests = [
    {
      name: "introspection_query",
      url: "https://asbdavani.app/api/graphql",
      body: { query: "{ __schema { queryType { name } mutationType { name } } }" }
    },
    {
      name: "introspection_full",
      url: "https://asbdavani.app/api/graphql",
      body: { query: "{ __schema { types { name kind } } }" }
    },
    {
      name: "racecards_simple",
      url: "https://asbdavani.app/api/graphql",
      body: { query: "{ racecards { id name } }" }
    },
    {
      name: "races_simple",
      url: "https://asbdavani.app/api/graphql",
      body: { query: "{ races { id name } }" }
    },
    {
      name: "horses_simple",
      url: "https://asbdavani.app/api/graphql",
      body: { query: "{ horses { id name } }" }
    },
    {
      name: "graphql_root",
      url: "https://asbdavani.app/graphql",
      body: { query: "{ __typename }" }
    },
    {
      name: "api_root",
      url: "https://asbdavani.app/api",
      body: { query: "{ __typename }" }
    }
  ];

  for (const test of tests) {
    try {
      const res = await fetch(test.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
          "Accept": "application/json",
          "Origin": "https://asbdavani.app",
          "Referer": "https://asbdavani.app/racecards"
        },
        body: JSON.stringify(test.body)
      });
      const text = await res.text();
      results.tests.push({
        name: test.name,
        url: test.url,
        status: res.status,
        contentType: res.headers.get("content-type"),
        responseSize: text.length,
        preview: text.substring(0, 800)
      });
    } catch (e) {
      results.tests.push({
        name: test.name,
        url: test.url,
        error: e.message
      });
    }
  }

  return new Response(JSON.stringify(results, null, 2), {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
}

// --- کشف ساختار GraphQL با تست‌های هدفمند ---
async function handleAsbGraphqlQuery(env, cors) {
  const results = { tests: [] };

  const tests = [
    { name: "raceCardInfo_minimal", query: "{ raceCardInfo { __typename } }" },
    { name: "raceCardInfo_id", query: "{ raceCardInfo { id } }" },
    { name: "raceCardInfo_name", query: "{ raceCardInfo { name } }" },
    { name: "raceCardInfo_all_fields", query: "{ raceCardInfo { id name round } }" },

    { name: "raceCardWeeks_minimal", query: "{ raceCardWeeks { __typename } }" },
    { name: "raceCardWeeks_id", query: "{ raceCardWeeks { id } }" },
    { name: "raceCardWeeks_name", query: "{ raceCardWeeks { name } }" },

    { name: "raceHorses_minimal", query: "{ raceHorses { __typename } }" },
    { name: "raceHorses_id", query: "{ raceHorses { id } }" },
    { name: "raceHorses_weight", query: "{ raceHorses { id weight } }" },
    { name: "raceHorses_horse", query: "{ raceHorses { id horse { id } } }" },
    { name: "raceHorses_horse_name", query: "{ raceHorses { id horse { id name } } }" },
    { name: "raceHorses_full", query: "{ raceHorses { id weight doping horse { id name } } }" },

    { name: "horses_page", query: "{ horses { page } }" },
    { name: "horses_page_data", query: "{ horses { page data { __typename } } }" },
    { name: "horses_page_items", query: "{ horses { page items { __typename } } }" },
    { name: "horses_page_nodes", query: "{ horses { page nodes { __typename } } }" },
    { name: "horses_page_results", query: "{ horses { page results { __typename } } }" },
    { name: "horses_page_horses", query: "{ horses { page horses { __typename } } }" },

    { name: "raceCardInfo_with_arg", query: "{ raceCardInfo(raceCardId: \"test\") { __typename } }" },
    { name: "raceCardInfo_with_id", query: "{ raceCardInfo(id: \"test\") { __typename } }" },
    { name: "raceCardWeeks_with_arg", query: "{ raceCardWeeks(raceCardId: \"test\") { __typename } }" },
    { name: "raceCardWeeks_weekId", query: "{ raceCardWeeks(weekId: \"test\") { __typename } }" },
    { name: "raceHorses_with_arg", query: "{ raceHorses(raceId: \"test\") { __typename } }" },
    { name: "raceHorses_with_raceHorseId", query: "{ raceHorses(raceHorseId: \"test\") { __typename } }" },
    { name: "raceHorses_with_horseId", query: "{ raceHorses(horseId: \"test\") { __typename } }" },

    { name: "query_me", query: "{ me { __typename } }" },
    { name: "query_user", query: "{ user { __typename } }" },
    { name: "query_viewer", query: "{ viewer { __typename } }" },
    { name: "query_raceCard", query: "{ raceCard { __typename } }" },
    { name: "query_week", query: "{ week { __typename } }" },
    { name: "query_weekHorses", query: "{ weekHorses { __typename } }" },
    { name: "query_horse", query: "{ horse { __typename } }" },
    { name: "query_race", query: "{ race { __typename } }" }
  ];

  for (const test of tests) {
    try {
      const res = await fetch("https://asbdavani.app/api/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
          "Accept": "application/json",
          "Origin": "https://asbdavani.app",
          "Referer": "https://asbdavani.app/racecards"
        },
        body: JSON.stringify({ query: test.query })
      });
      const text = await res.text();
      let parsed = null;
      try { parsed = JSON.parse(text); } catch (e) {}

      results.tests.push({
        name: test.name,
        query: test.query,
        status: res.status,
        responseSize: text.length,
        hasData: parsed?.data ? Object.keys(parsed.data).length > 0 : false,
        hasErrors: parsed?.errors ? parsed.errors.length > 0 : false,
        errorMessages: parsed?.errors?.map(e => e.message) || [],
        preview: text.substring(0, 500)
      });
    } catch (e) {
      results.tests.push({
        name: test.name,
        query: test.query,
        error: e.message
      });
    }
  }

  return new Response(JSON.stringify(results, null, 2), {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
}

// --- کشف عمیق‌تر GraphQL ---
async function handleAsbGraphqlDiscover(env, cors) {
  const results = { tests: [] };

  const raceIds = [
    "cmxw2k11j000vnix0383blyi1",
    "cmxxj9v3000sddxdb3d5ncxxv",
    "cmwhra4u9035rb2ud7iecsi5k",
    "cmxxjdymf00sqdxdb7gakmhh9",
    "cmxxjdfqf00rdtm8i3wd94ubs",
    "cmxy4v84t00x4l277tls8fqd4"
  ];
  const firstRaceId = raceIds[0];

  const tests = [
    { name: "raceCardInfo_real_id", query: `{ raceCardInfo(raceId: "${firstRaceId}") { __typename } }` },
    { name: "raceCardInfo_real_id_fields", query: `{ raceCardInfo(raceId: "${firstRaceId}") { id name round } }` },
    { name: "raceCardInfo_real_id_all", query: `{ raceCardInfo(raceId: "${firstRaceId}") { id name round horses { id } } }` },

    { name: "raceInfo_minimal", query: `{ raceInfo { __typename } }` },
    { name: "raceInfo_with_id", query: `{ raceInfo(raceId: "${firstRaceId}") { __typename } }` },
    { name: "raceInfo_id_field", query: `{ raceInfo(raceId: "${firstRaceId}") { id } }` },
    { name: "raceInfo_name", query: `{ raceInfo(raceId: "${firstRaceId}") { name } }` },
    { name: "raceInfo_round", query: `{ raceInfo(raceId: "${firstRaceId}") { round } }` },
    { name: "raceInfo_raceHorses", query: `{ raceInfo(raceId: "${firstRaceId}") { raceHorses { __typename } } }` },
    { name: "raceInfo_horses", query: `{ raceInfo(raceId: "${firstRaceId}") { horses { __typename } } }` },

    { name: "weeks_minimal", query: `{ weeks { __typename } }` },
    { name: "weeks_id", query: `{ weeks { id } }` },
    { name: "weeks_name", query: `{ weeks { name } }` },
    { name: "weeks_all", query: `{ weeks { id name } }` },

    { name: "weekRaces_minimal", query: `{ weekRaces { __typename } }` },
    { name: "weekRaces_id", query: `{ weekRaces { id } }` },
    { name: "weekRaces_raceId", query: `{ weekRaces { raceId } }` },
    { name: "weekRaces_all", query: `{ weekRaces { id raceId } }` },

    { name: "raceCardWeeks_raceId", query: `{ raceCardWeeks(raceId: "${firstRaceId}") { __typename } }` },
    { name: "raceCardWeeks_raceId_fields", query: `{ raceCardWeeks(raceId: "${firstRaceId}") { id } }` },
    { name: "raceCardWeeks_no_arg_id", query: `{ raceCardWeeks { id } }` },
    { name: "raceCardWeeks_no_arg_name", query: `{ raceCardWeeks { name } }` },
    { name: "raceCardWeeks_no_arg_all", query: `{ raceCardWeeks { id name year } }` },
    { name: "raceCardWeeks_no_arg_weekNumber", query: `{ raceCardWeeks { id weekNumber } }` },
    { name: "raceCardWeeks_no_arg_season", query: `{ raceCardWeeks { id season } }` },
    { name: "raceCardWeeks_no_arg_location", query: `{ raceCardWeeks { id location { name } } }` },

    { name: "weekBarcodes_minimal", query: `{ weekBarcodes { __typename } }` },
    { name: "weekBarcodes_id", query: `{ weekBarcodes { id } }` },

    { name: "weekCoachHorses_minimal", query: `{ weekCoachHorses { __typename } }` },
    { name: "weekCoachHorses_id", query: `{ weekCoachHorses { id } }` },

    { name: "users_minimal", query: `{ users { __typename } }` },
    { name: "users_id", query: `{ users { id } }` },

    { name: "raceHorses_with_real_horseId", query: `{ raceHorses(horseId: "cm9zvqgg5029do401lxoa0k07") { __typename } }` },
    { name: "raceHorses_with_real_horseId_data", query: `{ raceHorses(horseId: "cm9zvqgg5029do401lxoa0k07") { page } }` }
  ];

  for (const test of tests) {
    try {
      const res = await fetch("https://asbdavani.app/api/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
          "Accept": "application/json",
          "Origin": "https://asbdavani.app",
          "Referer": "https://asbdavani.app/racecards"
        },
        body: JSON.stringify({ query: test.query })
      });
      const text = await res.text();
      let parsed = null;
      try { parsed = JSON.parse(text); } catch (e) {}

      results.tests.push({
        name: test.name,
        query: test.query,
        status: res.status,
        responseSize: text.length,
        hasData: parsed?.data ? Object.keys(parsed.data).length > 0 : false,
        hasErrors: parsed?.errors ? parsed.errors.length > 0 : false,
        errorMessages: parsed?.errors?.map(e => e.message) || [],
        dataPreview: parsed?.data ? JSON.stringify(parsed.data).substring(0, 400) : null
      });
    } catch (e) {
      results.tests.push({
        name: test.name,
        query: test.query,
        error: e.message
      });
    }
  }

  return new Response(JSON.stringify(results, null, 2), {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
}

// --- تست آرگومان‌های مختلف raceCardWeeks ---
async function handleAsbGraphqlWeeks(env, cors) {
  const results = { tests: [] };

  const argVariants = [
    { name: "no_args", query: `{ raceCardWeeks { id name weekNumber } }` },
    { name: "year_1403", query: `{ raceCardWeeks(year: 1403) { id name weekNumber } }` },
    { name: "year_1404", query: `{ raceCardWeeks(year: 1404) { id name weekNumber } }` },
    { name: "year_1405", query: `{ raceCardWeeks(year: 1405) { id name weekNumber } }` },
    { name: "season_FALL", query: `{ raceCardWeeks(season: "FALL") { id name weekNumber } }` },
    { name: "season_SPRING", query: `{ raceCardWeeks(season: "SPRING") { id name weekNumber } }` },
    { name: "season_SUMMER", query: `{ raceCardWeeks(season: "SUMMER") { id name weekNumber } }` },
    { name: "location_1", query: `{ raceCardWeeks(locationId: "1") { id name weekNumber } }` },
    { name: "locationIds_1_2", query: `{ raceCardWeeks(locationIds: ["1","2"]) { id name weekNumber } }` },
    { name: "limit_10", query: `{ raceCardWeeks(limit: 10) { id name weekNumber } }` },
    { name: "take_10", query: `{ raceCardWeeks(take: 10) { id name weekNumber } }` },
    { name: "page_1", query: `{ raceCardWeeks(page: 1) { id name weekNumber } }` },
    { name: "weekNumber_5", query: `{ raceCardWeeks(weekNumber: 5) { id name } }` },
    { name: "date_1405", query: `{ raceCardWeeks(date: "1405-01-01") { id name } }` },
    { name: "date_2026", query: `{ raceCardWeeks(date: "2026-12-20") { id name } }` },
    { name: "past_true", query: `{ raceCardWeeks(past: true) { id name weekNumber } }` },
    { name: "archive_true", query: `{ raceCardWeeks(archive: true) { id name weekNumber } }` },
    { name: "status_ARCHIVED", query: `{ raceCardWeeks(status: ARCHIVED) { id name } }` },
    { name: "status_FINISHED", query: `{ raceCardWeeks(status: FINISHED) { id name } }` }
  ];

  for (const test of argVariants) {
    try {
      const res = await fetch("https://asbdavani.app/api/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
          "Accept": "application/json",
          "Origin": "https://asbdavani.app",
          "Referer": "https://asbdavani.app/racecards"
        },
        body: JSON.stringify({ query: test.query })
      });
      const text = await res.text();
      let parsed = null;
      try { parsed = JSON.parse(text); } catch (e) {}

      results.tests.push({
        name: test.name,
        query: test.query,
        status: res.status,
        hasData: parsed?.data ? Object.keys(parsed.data).length > 0 : false,
        hasErrors: parsed?.errors ? parsed.errors.length > 0 : false,
        errorMessages: parsed?.errors?.map(e => e.message) || [],
        dataPreview: parsed?.data ? JSON.stringify(parsed.data).substring(0, 500) : null
      });
    } catch (e) {
      results.tests.push({ name: test.name, query: test.query, error: e.message });
    }
  }

  return new Response(JSON.stringify(results, null, 2), {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
}

// --- تست raceCardWeeks با Enum صحیح ---
async function handleAsbGraphqlWeeks2(env, cors) {
  const results = { tests: [] };

  const argVariants = [
    { name: "season_FALL_enum", query: `{ raceCardWeeks(season: FALL) { id name weekNumber } }` },
    { name: "season_SPRING_enum", query: `{ raceCardWeeks(season: SPRING) { id name weekNumber } }` },
    { name: "season_SUMMER_enum", query: `{ raceCardWeeks(season: SUMMER) { id name weekNumber } }` },
    { name: "season_WINTER_enum", query: `{ raceCardWeeks(season: WINTER) { id name weekNumber } }` },
    { name: "loc1_season_FALL", query: `{ raceCardWeeks(locationId: "1", season: FALL) { id name weekNumber } }` },
    { name: "loc2_season_FALL", query: `{ raceCardWeeks(locationId: "2", season: FALL) { id name weekNumber } }` },
    { name: "loc6_season_FALL", query: `{ raceCardWeeks(locationId: "6", season: FALL) { id name weekNumber } }` },
    { name: "loc1_season_SPRING", query: `{ raceCardWeeks(locationId: "1", season: SPRING) { id name weekNumber } }` },
    { name: "loc1_season_FALL_page1", query: `{ raceCardWeeks(locationId: "1", season: FALL, page: 1) { id name weekNumber } }` },
    { name: "loc1_season_FALL_page2", query: `{ raceCardWeeks(locationId: "1", season: FALL, page: 2) { id name weekNumber } }` },
    { name: "loc1_season_FALL_full", query: `{ raceCardWeeks(locationId: "1", season: FALL, page: 1) { id name weekNumber year } }` },
    { name: "loc1_season_FALL_full2", query: `{ raceCardWeeks(locationId: "1", season: FALL, page: 1) { id name weekNumber startDate endDate } }` },
    { name: "loc3", query: `{ raceCardWeeks(locationId: "3", season: FALL) { id name weekNumber } }` },
    { name: "loc4", query: `{ raceCardWeeks(locationId: "4", season: FALL) { id name weekNumber } }` },
    { name: "loc5", query: `{ raceCardWeeks(locationId: "5", season: FALL) { id name weekNumber } }` },
    { name: "loc7", query: `{ raceCardWeeks(locationId: "7", season: FALL) { id name weekNumber } }` },
    { name: "loc8", query: `{ raceCardWeeks(locationId: "8", season: FALL) { id name weekNumber } }` },
    { name: "loc9", query: `{ raceCardWeeks(locationId: "9", season: FALL) { id name weekNumber } }` },
    { name: "loc10", query: `{ raceCardWeeks(locationId: "10", season: FALL) { id name weekNumber } }` },
    { name: "fields_typename", query: `{ raceCardWeeks(locationId: "1", season: FALL) { __typename } }` },
    { name: "fields_id_only", query: `{ raceCardWeeks(locationId: "1", season: FALL) { id } }` },
    { name: "fields_name_only", query: `{ raceCardWeeks(locationId: "1", season: FALL) { name } }` },
    { name: "fields_weekNumber_only", query: `{ raceCardWeeks(locationId: "1", season: FALL) { weekNumber } }` },
    { name: "season_FALL_page1", query: `{ raceCardWeeks(season: FALL, page: 1) { id name weekNumber } }` },
    { name: "page1_only", query: `{ raceCardWeeks(page: 1) { id name weekNumber } }` }
  ];

  for (const test of argVariants) {
    try {
      const res = await fetch("https://asbdavani.app/api/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
          "Accept": "application/json",
          "Origin": "https://asbdavani.app",
          "Referer": "https://asbdavani.app/racecards"
        },
        body: JSON.stringify({ query: test.query })
      });
      const text = await res.text();
      let parsed = null;
      try { parsed = JSON.parse(text); } catch (e) {}

      results.tests.push({
        name: test.name,
        query: test.query,
        status: res.status,
        hasData: parsed?.data ? Object.keys(parsed.data).length > 0 : false,
        hasErrors: parsed?.errors ? parsed.errors.length > 0 : false,
        errorMessages: parsed?.errors?.map(e => e.message) || [],
        dataPreview: parsed?.data ? JSON.stringify(parsed.data).substring(0, 1000) : null
      });
    } catch (e) {
      results.tests.push({ name: test.name, query: test.query, error: e.message });
    }
  }

  return new Response(JSON.stringify(results, null, 2), {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
}

// --- تست آرشیو RSC برای تاریخ مشخص ---
async function handleAsbArchiveRsc(env, cors, date) {
  try {
    const urls = [
      `https://asbdavani.app/racecards?date=${date}`,
      `https://asbdavani.app/racecards/${date}`,
      `https://asbdavani.app/racecards?day=${date}`,
      `https://asbdavani.app/archive/${date}`
    ];

    const results = { date, attempts: [] };

    for (const url of urls) {
      try {
        const res = await fetch(url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml",
            "Accept-Language": "fa-IR,fa;q=0.9"
          }
        });

        const html = await res.text();
        const rscRegex = /self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g;
        const rscChunks = [];
        let m;
        while ((m = rscRegex.exec(html)) !== null) {
          let chunk = m[1];
          try { chunk = JSON.parse('"' + chunk + '"'); } catch (e) {}
          rscChunks.push(chunk);
        }
        const fullRsc = rscChunks.join("\n");

        const hasRaceHorses = /"raceHorses"\s*:/.test(fullRsc);
        const horseCount = (fullRsc.match(/"horseId"\s*:/g) || []).length;
        const raceCount = (fullRsc.match(/"raceName"\s*:/g) || []).length;
        const dateMatches = fullRsc.match(/20\d{2}-\d{2}-\d{2}/g) || [];

        results.attempts.push({
          url,
          status: res.status,
          htmlSize: html.length,
          rscSize: fullRsc.length,
          hasRaceHorses,
          horseCount,
          raceCount,
          dateMatches: [...new Set(dateMatches)].slice(0, 10),
          preview: fullRsc.substring(0, 300)
        });
      } catch (e) {
        results.attempts.push({ url, error: e.message });
      }
    }

    return new Response(JSON.stringify(results, null, 2), {
      status: 200,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" }
    });
  }
}

// --- استخراج لیست مسابقات و اسب‌ها از RSC ---
async function handleAsbRacecards(env, cors) {
  try {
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

    const rscRegex = /self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g;
    const rscChunks = [];
    let m;
    while ((m = rscRegex.exec(html)) !== null) {
      let chunk = m[1];
      try { chunk = JSON.parse('"' + chunk + '"'); } catch (e) {}
      rscChunks.push(chunk);
    }
    const fullRsc = rscChunks.join("\n");

    const horsesMap = new Map();
    const racesList = [];

    const rhRegex = /"raceHorses"\s*:\s*\[/g;
    let rhMatch;
    while ((rhMatch = rhRegex.exec(fullRsc)) !== null) {
      const startIdx = rhMatch.index + rhMatch[0].length - 1;
      const endIdx = findMatchingBracket(fullRsc, startIdx, "[", "]");
      if (endIdx === -1) continue;

      const arrStr = fullRsc.substring(startIdx, endIdx + 1);
      try {
        const raceHorses = JSON.parse(arrStr);
        const beforeText = fullRsc.substring(Math.max(0, rhMatch.index - 2000), rhMatch.index);
        const raceNameMatches = beforeText.match(/"name"\s*:\s*"([^"]+)"/g);
        const roundMatch = beforeText.match(/"round"\s*:\s*(\d+)/);
        const raceIdMatch = beforeText.match(/"id"\s*:\s*"(cm[a-z0-9]{20,})"/);

        let raceName = "";
        if (raceNameMatches && raceNameMatches.length > 0) {
          raceName = raceNameMatches[raceNameMatches.length - 1].replace(/"name"\s*:\s*"/, "").replace(/"$/, "");
        }
        const round = roundMatch ? parseInt(roundMatch[1]) : null;
        const raceId = raceIdMatch ? raceIdMatch[1] : null;

        const raceHorsesData = [];
        for (const rh of raceHorses) {
          if (!rh.horse || !rh.horse.id) continue;
          const h = rh.horse;
          const horseInfo = {
            horseId: h.id,
            horseName: h.name || "نامشخص",
            birthdate: h.birthdate || "",
            sex: h.sex || "",
            starts: h.starts || 0,
            p1: h.p1 || 0,
            p2: h.p2 || 0,
            p3: h.p3 || 0,
            lastRanks: h.lastRanks || [],
            fatherName: h.father?.name || "",
            weight: rh.weight || null,
            doping: rh.doping || null,
            raceHorseId: rh.id || ""
          };
          raceHorsesData.push(horseInfo);

          if (!horsesMap.has(h.id)) {
            horsesMap.set(h.id, horseInfo);
          }
        }

        racesList.push({
          raceId,
          round,
          raceName,
          horses: raceHorsesData
        });
      } catch (e) {}
    }

    if (horsesMap.size === 0) {
      const horseRegex = /\/performance\/horses\/([a-zA-Z0-9]+)/g;
      let match;
      while ((match = horseRegex.exec(html)) !== null) {
        const id = match[1];
        if (!horsesMap.has(id)) {
          horsesMap.set(id, { horseId: id, horseName: "", allText: "" });
        }
      }
    }

    const horses = [...horsesMap.values()];
    racesList.sort((a, b) => (a.round || 0) - (b.round || 0));

    const note = horses.length === 0
      ? "هیچ اسبی یافت نشد. ممکن است صفحه‌ی racecards ساختار متفاوتی داشته باشد."
      : `${horses.length} اسب در ${racesList.length} مسابقه پیدا شد.`;

    return new Response(JSON.stringify({
      horses,
      races: racesList,
      count: horses.length,
      racesCount: racesList.length,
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

// --- تحلیل JS Chunks برای پیدا کردن URL API واقعی ---
async function handleAsbJsChunks(env, cors) {
  const results = { chunks: [], foundApiUrls: [], foundEndpoints: [] };
  try {
    const pageRes = await fetch("https://asbdavani.app/performance/horses/cm9zvqgg5029do401lxoa0k07", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        "Accept": "text/html"
      }
    });
    const html = await pageRes.text();

    const jsRegex = /\/_next\/static\/chunks\/[a-zA-Z0-9_-]+\.js/g;
    const jsUrls = [...new Set(html.match(jsRegex) || [])].slice(0, 20);
    results.chunks = jsUrls;

    for (const jsUrl of jsUrls) {
      try {
        const fullUrl = "https://asbdavani.app" + jsUrl;
        const res = await fetch(fullUrl, {
          headers: { "User-Agent": "Mozilla/5.0" }
        });
        const jsContent = await res.text();

        const apiRegex = /https?:\/\/[a-zA-Z0-9._-]+\.[a-zA-Z]{2,}[^\s"'<>\\]*/g;
        const urls = (jsContent.match(apiRegex) || []).filter(u => !u.includes("google") && !u.includes("schema.org") && !u.includes("w3.org") && !u.includes("gstatic") && !u.includes("aparat"));
        urls.forEach(u => {
          if (!results.foundApiUrls.includes(u)) results.foundApiUrls.push(u);
        });

        const pathRegex = /["'](\/(?:api|v\d|graphql|rest|data)[^"']*)["']/g;
        let pm;
        while ((pm = pathRegex.exec(jsContent)) !== null) {
          if (!results.foundEndpoints.includes(pm[1])) results.foundEndpoints.push(pm[1]);
        }

        const fetchRegex = /fetch\s*\(\s*["'`]([^"'`]+)["'`]/g;
        let fm;
        while ((fm = fetchRegex.exec(jsContent)) !== null) {
          if (!results.foundEndpoints.includes(fm[1])) results.foundEndpoints.push(fm[1]);
        }

      } catch (e) {}
    }

    results.foundApiUrls = [...new Set(results.foundApiUrls)].slice(0, 50);
    results.foundEndpoints = [...new Set(results.foundEndpoints)].slice(0, 50);

  } catch (e) {
    results.error = e.message;
  }

  return new Response(JSON.stringify(results, null, 2), {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
}

// --- تحلیل RSC صفحه‌ی اسب برای پیدا کردن API واقعی ---
async function handleAsbHorseRsc(horseId, env, cors) {
  const results = { horseId, foundUrls: [], foundApiPaths: [], foundFetchCalls: [], rscChunks: 0, rscSize: 0, samples: [] };
  try {
    const pageRes = await fetch(`https://asbdavani.app/performance/horses/${horseId}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml",
        "Accept-Language": "fa-IR,fa;q=0.9,en;q=0.8"
      }
    });
    const html = await pageRes.text();
    results.htmlSize = html.length;
    results.pageStatus = pageRes.status;

    const rscRegex = /self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g;
    const rscChunks = [];
    let m;
    while ((m = rscRegex.exec(html)) !== null) {
      let chunk = m[1];
      try { chunk = JSON.parse('"' + chunk + '"'); } catch (e) {}
      rscChunks.push(chunk);
    }
    const fullRsc = rscChunks.join("\n");
    results.rscChunks = rscChunks.length;
    results.rscSize = fullRsc.length;

    const allText = html + "\n" + fullRsc;
    const urlRegex = /https?:\/\/[a-zA-Z0-9._-]+\.[a-zA-Z]{2,}[^\s"'<>\\]*/g;
    results.foundUrls = [...new Set((allText.match(urlRegex) || []))].slice(0, 100);

    const pathRegex = /["'](\/(?:api|graphql|v1|v2|v3|rest|data)[^"']*)["']/g;
    results.foundApiPaths = [...new Set((allText.match(pathRegex) || []))].slice(0, 100);

    const fetchRegex = /(?:fetch|axios|\.get|\.post)\s*\([^\n]{0,300}/g;
    results.foundFetchCalls = (allText.match(fetchRegex) || []).slice(0, 50);

    const hostRegex = /["'](https?:\/\/[a-zA-Z0-9.-]+\.(?:app|com|org|net|ir))["']/g;
    results.foundHosts = [...new Set((allText.match(hostRegex) || []).map(m => m.replace(/["']/g, "")))].slice(0, 50);

    results.samples = rscChunks
      .filter(c => /api|fetch|axios|http/i.test(c))
      .slice(0, 5)
      .map(c => c.substring(0, 500));

    results.hasGraphQL = /graphql/i.test(allText);
    results.hasRestApi = /\/api\//i.test(allText);

    results.apiKeywords = {
      hasApi: /api/i.test(allText),
      hasGraphql: /graphql/i.test(allText),
      hasFetch: /fetch/i.test(allText),
      hasAxios: /axios/i.test(allText),
      hasWebsocket: /websocket|wss?:/i.test(allText)
    };

    results.rscPreview = fullRsc.substring(0, 1000);

  } catch (e) {
    results.error = e.message;
  }

  return new Response(JSON.stringify(results, null, 2), {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
  });
}

// --- تابع کمکی: پیدا کردن براکت بسته‌ی متناظر ---
function findMatchingBracket(str, startIdx, openChar, closeChar) {
  let depth = 0;
  let inString = false;
  let escapeNext = false;
  for (let i = startIdx; i < str.length; i++) {
    const ch = str[i];
    if (escapeNext) { escapeNext = false; continue; }
    if (ch === "\\") { escapeNext = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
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

// --- استخراج HTML خام بخش بالای صفحه ---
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

// --- استخراج داده‌های اسب ---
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

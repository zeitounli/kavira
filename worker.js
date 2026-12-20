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

    // مسیر مدیریت دانش: /knowledge
    if (path === "/knowledge") {
      if (request.method === "GET") {
        return await handleKnowledgeGet(env, cors);
      }
      if (request.method === "POST") {
        return await handleKnowledgePost(request, env, cors);
      }
      return new Response("Method not allowed", { status: 405, headers: cors });
    }

    // مسیر پیش‌فرض چت (POST /)
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: cors });
    }

    try {
      const body = await request.json();
      const question = body.question || "";
      const knowledge = body.knowledge || [];
      const history = body.history || [];
      const model = body.model || "openai/gpt-oss-120b";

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

      // ساخت آرایه‌ی پیام‌ها: system + تاریخچه + سؤال فعلی
      const messages = [{ role: "system", content: systemPrompt }];

      if (Array.isArray(history)) {
        for (const h of history) {
          if (!h || !h.text) continue;
          const role = h.role === "assistant" ? "assistant" : "user";
          messages.push({ role, content: String(h.text) });
        }
      }

      messages.push({ role: "user", content: question });

      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          temperature: 0.2,
          max_tokens: 2048
        })
      });

      const data = await res.json();

      if (!res.ok) {
        return new Response(JSON.stringify({ error: data }), {
          status: res.status,
          headers: { ...cors, "Content-Type": "application/json" }
        });
      }

      const answer =
        data.choices?.[0]?.message?.content || "(پاسخی دریافت نشد)";

      return new Response(JSON.stringify({ answer }), {
        status: 200,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    } catch (e) {
      return new Response(
        JSON.stringify({ error: "خطای سرور: " + e.message }),
        {
          status: 500,
          headers: { ...cors, "Content-Type": "application/json" }
        }
      );
    }
  }
};

// --- توابع دانش (GitHub) ---

async function githubFetch(env, path, options = {}) {
  const repo = env.GITHUB_REPO || "zeitounli/kavira";
  const branch = env.GITHUB_BRANCH || "main";
  const token = env.GITHUB_TOKEN;

  if (!token) {
    throw new Error("GITHUB_TOKEN تنظیم نشده");
  }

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

async function handleKnowledgeGet(env, cors) {
  try {
    const res = await githubFetch(env, "docs/knowledge.json", { method: "GET" });
    if (res.status === 404) {
      return new Response(JSON.stringify({ version: 1, items: [] }), {
        status: 200,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }
    if (!res.ok) {
      const err = await res.text();
      return new Response(JSON.stringify({ error: "GitHub GET failed", details: err }), {
        status: res.status,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }
    const data = await res.json();
    const content = atob(data.content.replace(/\n/g, ""));
    return new Response(content, {
      status: 200,
      headers: { ...cors, "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" }
    });
  }
}

async function handleKnowledgePost(request, env, cors) {
  try {
    const body = await request.json();
    const items = body.items || [];

    // خواندن sha فعلی فایل (برای به‌روزرسانی)
    let sha = null;
    try {
      const existing = await githubFetch(env, "docs/knowledge.json", { method: "GET" });
      if (existing.ok) {
        const existingData = await existing.json();
        sha = existingData.sha;
      }
    } catch (e) {
      // اگر فایل نبود، بدون sha می‌سازیم
    }

    const payload = {
      version: 1,
      updatedAt: new Date().toISOString(),
      items: items
    };

    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload, null, 2))));

    const putBody = {
      message: "docs: update knowledge.json from Kavira Chat",
      content: encoded,
      branch: env.GITHUB_BRANCH || "main"
    };
    if (sha) putBody.sha = sha;

    const putRes = await githubFetch(env, "docs/knowledge.json", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(putBody)
    });

    if (!putRes.ok) {
      const err = await putRes.text();
      return new Response(JSON.stringify({ error: "GitHub PUT failed", details: err }), {
        status: putRes.status,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({ ok: true, count: items.length }), {
      status: 200,
      headers: { ...cors, "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json" }
    });
  }
}

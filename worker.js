export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/knowledge") {
      if (request.method === "GET") return await handleKnowledgeGet(env, cors);
      if (request.method === "POST") return await handleKnowledgePost(request, env, cors);
      return new Response("Method not allowed", { status: 405, headers: cors });
    }

    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

    try {
      const body = await request.json();
      const question = body.question || "";
      const knowledge = body.knowledge || [];
      const history = body.history || [];
      const model = body.model || "openai/gpt-oss-120b";

      if (!question.trim()) return new Response(JSON.stringify({ error: "سؤال خالی است" }), { status: 400, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

      const apiKey = env.GROQ_API_KEY;
      if (!apiKey) return new Response(JSON.stringify({ error: "GROQ_API_KEY تنظیم نشده" }), { status: 500, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

      let knowledgeText = "";
      if (Array.isArray(knowledge) && knowledge.length > 0) {
        knowledgeText = "\n\n--- دانش سازمانی موجود ---\n" + knowledge.map((k, i) => `[${i + 1}] ${k}`).join("\n") + "\n--- پایان دانش ---";
      }

      const systemPrompt =
        "You are Kavira, a Persian enterprise intelligence assistant.\n" +
        "CRITICAL RULES:\n" +
        "1. Always respond in Persian.\n" +
        "2. Use ONLY the knowledge provided below. Do NOT invent facts, names, dates, addresses, phone numbers, or certificates not explicitly present in the knowledge.\n" +
        "3. If knowledge is insufficient, say clearly: «در دانش موجود اطلاعات کافی برای پاسخ به این سؤال وجود ندارد.» and ask user to add data.\n" +
        "4. Never guess. Keep answer faithful to source.\n" +
        "5. Use conversation history to understand follow-up questions, but still respect knowledge boundaries." + knowledgeText;

      const messages = [{ role: "system", content: systemPrompt }];

      if (Array.isArray(history) && history.length > 0) {
        const recent = history.slice(-12);
        for (const msg of recent) {
          if (msg.text && msg.text.trim()) {
            messages.push({ role: msg.role === "user" ? "user" : "assistant", content: msg.text });
          }
        }
      }

      messages.push({ role: "user", content: question });

      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({ model, messages, temperature: 0.2, max_tokens: 2048 })
      });

      const data = await res.json();
      if (!res.ok) return new Response(JSON.stringify({ error: data }), { status: res.status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

      const answer = data.choices?.[0]?.message?.content || "(پاسخی دریافت نشد)";
      return new Response(JSON.stringify({ answer }), { status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
    } catch (e) {
      return new Response(JSON.stringify({ error: "خطای سرور: " + e.message }), { status: 500, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
    }
  }
};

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

async function handleKnowledgeGet(env, cors) {
  try {
    const res = await githubFetch(env, "docs/knowledge.json", { method: "GET" });
    if (res.status === 404) return new Response(JSON.stringify({ version: 1, items: [] }), { status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
    if (!res.ok) return new Response(JSON.stringify({ error: "GitHub GET failed" }), { status: res.status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
    const data = await res.json();
    const cleanContent = data.content.replace(/\n/g, "").replace(/\r/g, "");
    const binary = atob(cleanContent);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const text = new TextDecoder("utf-8").decode(bytes);
    return new Response(text, { status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
  }
}

async function handleKnowledgePost(request, env, cors) {
  try {
    const body = await request.json();
    const items = body.items || [];
    let sha = null;
    try {
      const existing = await githubFetch(env, "docs/knowledge.json", { method: "GET" });
      if (existing.ok) sha = (await existing.json()).sha;
    } catch (e) {}

    const payload = { version: 1, updatedAt: new Date().toISOString(), items };
    const jsonText = JSON.stringify(payload, null, 2);
    const bytes = new TextEncoder().encode(jsonText);
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    const encoded = btoa(binary);

    const putBody = { message: "docs: update knowledge.json from Kavira Chat", content: encoded, branch: env.GITHUB_BRANCH || "main" };
    if (sha) putBody.sha = sha;

    const putRes = await githubFetch(env, "docs/knowledge.json", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(putBody) });
    if (!putRes.ok) return new Response(JSON.stringify({ error: "GitHub PUT failed" }), { status: putRes.status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

    return new Response(JSON.stringify({ ok: true, count: items.length }), { status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
  }
}

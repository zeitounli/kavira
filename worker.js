export default {
  async fetch(request, env) {
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });
    try {
      const { question, model = "qwen/qwen3.5-235b-a22b" } = await request.json();
      if (!question || !question.trim()) return new Response(JSON.stringify({ error: "سؤال خالی است" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
      const apiKey = env.NVIDIA_API_KEY;
      if (!apiKey) return new Response(JSON.stringify({ error: "NVIDIA_API_KEY تنظیم نشده" }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
      const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: "You are a helpful assistant for Kavira. Respond in Persian." },
            { role: "user", content: question }
          ],
          max_tokens: 2048,
          temperature: 0.7
        })
      });
      const data = await res.json();
      if (!res.ok) return new Response(JSON.stringify({ error: data }), { status: res.status, headers: { ...cors, "Content-Type": "application/json" } });
      const answer = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "(پاسخی دریافت نشد)";
      return new Response(JSON.stringify({ answer }), { status: 200, headers: { ...cors, "Content-Type": "application/json" } });
    } catch (e) {
      return new Response(JSON.stringify({ error: "خطای سرور: " + e.message }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
    }
  }
};

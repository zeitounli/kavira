export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: cors });
    }

    try {
      const body = await request.json();
      const question = body.question || "";
      const knowledge = body.knowledge || [];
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
          "\n\nدانش سازمانی موجود (از پرونده‌های Kavira):\n" +
          knowledge
            .map((k, i) => `${i + 1}. ${k}`)
            .join("\n");
      }

      const systemPrompt =
        "You are a helpful assistant for Kavira, a Persian enterprise intelligence platform. " +
        "Always respond in Persian. Use the provided knowledge if relevant." +
        knowledgeText;

      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: question }
          ],
          temperature: 0.7,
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

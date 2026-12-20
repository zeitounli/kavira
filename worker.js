async function handleKnowledgeGet(env, cors) {
  try {
    const res = await githubFetch(env, "docs/knowledge.json", { method: "GET" });
    if (res.status === 404) {
      return new Response(JSON.stringify({ version: 1, items: [] }), {
        status: 200,
        headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
      });
    }
    if (!res.ok) {
      const err = await res.text();
      return new Response(JSON.stringify({ error: "GitHub GET failed", details: err }), {
        status: res.status,
        headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
      });
    }
    const data = await res.json();
    const binary = atob(data.content.replace(/\n/g, ""));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const text = new TextDecoder("utf-8").decode(bytes);
    return new Response(text, {
      status: 200,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
    });
  }
}

async function handleKnowledgePost(request, env, cors) {
  try {
    const body = await request.json();
    const items = body.items || [];

    let sha = null;
    try {
      const existing = await githubFetch(env, "docs/knowledge.json", { method: "GET" });
      if (existing.ok) {
        const existingData = await existing.json();
        sha = existingData.sha;
      }
    } catch (e) {}

    const payload = {
      version: 1,
      updatedAt: new Date().toISOString(),
      items: items
    };

    const jsonText = JSON.stringify(payload, null, 2);
    const bytes = new TextEncoder().encode(jsonText);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const encoded = btoa(binary);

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
        headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
      });
    }

    return new Response(JSON.stringify({ ok: true, count: items.length }), {
      status: 200,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
    });
  }
}

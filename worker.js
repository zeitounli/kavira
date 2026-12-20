<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>کاویرا — اتاق گفتگو</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Tahoma, "Vazirmatn", sans-serif; background: #0f172a; color: #e2e8f0; height: 100vh; display: flex; flex-direction: column; }
  header { background: #1e293b; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; gap: 8px; flex-wrap: wrap; }
  header h1 { font-size: 15px; color: #38bdf8; }
  header .btns { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; }
  header button { background: transparent; border: 1px solid #475569; color: #cbd5e1; padding: 6px 9px; border-radius: 8px; font-family: inherit; cursor: pointer; font-size: 11px; }
  header button:hover { background: #334155; }
  #model-select {
    background: #0f172a;
    border: 1px solid #475569;
    color: #cbd5e1;
    padding: 6px 8px;
    border-radius: 8px;
    font-family: inherit;
    font-size: 11px;
    cursor: pointer;
    outline: none;
  }
  #model-select:focus { border-color: #38bdf8; }
  #knowledge-panel { background: #1e293b; border-bottom: 1px solid #334155; padding: 12px 16px; display: none; max-height: 40vh; overflow-y: auto; }
  #knowledge-panel.open { display: block; }
  #knowledge-panel h3 { font-size: 13px; color: #94a3b8; margin-bottom: 8px; }
  .k-item { background: #0f172a; border: 1px solid #334155; border-radius: 8px; padding: 8px 10px; margin-bottom: 6px; font-size: 13px; display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
  .k-item .k-text { flex: 1; white-space: pre-wrap; line-height: 1.6; }
  .k-item .k-del { background: transparent; border: none; color: #ef4444; cursor: pointer; font-size: 16px; padding: 0 4px; }
  #k-form { display: flex; gap: 6px; margin-top: 8px; }
  #k-input { flex: 1; padding: 8px 10px; border-radius: 8px; border: 1px solid #475569; background: #0f172a; color: #e2e8f0; font-family: inherit; font-size: 13px; resize: none; min-height: 38px; }
  #k-add { background: #16a34a; color: white; border: none; border-radius: 8px; padding: 0 14px; font-family: inherit; font-size: 13px; cursor: pointer; }
  #messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px; }
  .msg { max-width: 85%; padding: 10px 14px; border-radius: 14px; line-height: 1.7; font-size: 14px; word-wrap: break-word; white-space: pre-wrap; }
  .msg.user { background: #2563eb; color: white; align-self: flex-start; border-bottom-right-radius: 4px; }
  .msg.assistant { background: #334155; color: #e2e8f0; align-self: flex-end; border-bottom-left-radius: 4px; }
  .msg.error { background: #7f1d1d; color: #fecaca; align-self: center; font-size: 13px; }
  .msg .meta { font-size: 10px; color: #94a3b8; margin-top: 4px; display: block; }
  #input-bar { display: flex; gap: 8px; padding: 12px; background: #1e293b; border-top: 1px solid #334155; align-items: center; }
  #input { flex: 1; padding: 12px 14px; border-radius: 10px; border: 1px solid #475569; background: #0f172a; color: #e2e8f0; font-family: inherit; font-size: 14px; outline: none; }
  #input:focus { border-color: #38bdf8; }
  #send { background: #2563eb; color: white; border: none; border-radius: 10px; padding: 0 20px; height: 44px; font-family: inherit; font-size: 14px; cursor: pointer; font-weight: bold; }
  #send:disabled { background: #475569; cursor: not-allowed; }
  #mic {
    background: #475569;
    color: white;
    border: none;
    border-radius: 50%;
    width: 44px;
    height: 44px;
    font-size: 20px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: background 0.2s;
  }
  #mic:hover { background: #64748b; }
  #mic.recording {
    background: #dc2626;
    animation: pulse 1.2s infinite;
  }
  @keyframes pulse {
    0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7); }
    70% { box-shadow: 0 0 0 12px rgba(220, 38, 38, 0); }
    100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
  }
  .typing { color: #94a3b8; font-style: italic; }

  @media print {
    body { background: white; color: black; height: auto; display: block; }
    header, #knowledge-panel, #input-bar, .btns { display: none !important; }
    #messages { overflow: visible; padding: 0; display: block; }
    .msg { max-width: 100%; border-radius: 6px; margin-bottom: 10px; page-break-inside: avoid; }
    .msg.user { background: #e0e7ff; color: #1e3a8a; border: 1px solid #93c5fd; }
    .msg.assistant { background: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; }
    .msg.error { background: #fee2e2; color: #7f1d1d; }
    .msg::before { font-weight: bold; display: block; margin-bottom: 4px; }
    .msg.user::before { content: "👤 شما:"; }
    .msg.assistant::before { content: "🤖 کاویرا:"; }
    .msg .meta { display: none; }
  }
</style>
</head>
<body>
<header>
  <h1>💬 کاویرا — اتاق گفتگو</h1>
  <div class="btns">
    <select id="model-select" onchange="changeModel()" title="مدل فعال">
      <option value="openai/gpt-oss-120b">GPT-OSS 120B</option>
    </select>
    <button onclick="toggleKnowledge()">📚 دانش من</button>
    <button onclick="exportPdf()">🖨️ خروجی PDF</button>
    <button onclick="shareChat()">📤 اشتراک‌گذاری</button>
    <button onclick="clearChat()">🗑️ پاک‌کردن</button>
  </div>
</header>

<div id="knowledge-panel">
  <h3>پرونده‌های دانش (به مدل داده می‌شوند)</h3>
  <div id="k-list"></div>
  <div id="k-form">
    <textarea id="k-input" placeholder="متن دانش را اینجا بنویسید... مثلاً: منیرالدین زیتونلی، کد ملی ۶۲۴۹۶۲۱۳۹۳، پرونده‌ی کشاورزی زیتون"></textarea>
    <button id="k-add" onclick="addKnowledge()">افزودن</button>
  </div>
</div>

<div id="messages"></div>

<div id="input-bar">
  <button id="mic" onclick="toggleMic()" title="ورود صوتی">🎤</button>
  <input id="input" type="text" placeholder="سؤال خود را بنویسید یا با میکروفون بگویید..." autocomplete="off">
  <button id="send" onclick="sendMessage()">ارسال</button>
</div>

<script>
const WORKER_URL = "https://kavira.zeitounli.workers.dev/";
const messagesEl = document.getElementById("messages");
const inputEl = document.getElementById("input");
const sendBtn = document.getElementById("send");
const micBtn = document.getElementById("mic");
const kPanel = document.getElementById("knowledge-panel");
const kList = document.getElementById("k-list");
const kInput = document.getElementById("k-input");
const modelSelect = document.getElementById("model-select");

let knowledge = JSON.parse(localStorage.getItem("kavira_knowledge") || "[]");
let history = JSON.parse(localStorage.getItem("kavira_history") || "[]");
let selectedModel = "openai/gpt-oss-120b";
let recognition = null;
let isRecording = false;

function saveKnowledge() { localStorage.setItem("kavira_knowledge", JSON.stringify(knowledge)); }
function saveHistory() { localStorage.setItem("kavira_history", JSON.stringify(history)); }

function changeModel() {
  selectedModel = modelSelect.value;
}

function renderKnowledge() {
  kList.innerHTML = "";
  if (knowledge.length === 0) {
    kList.innerHTML = '<p style="color:#64748b;font-size:12px;">هنوز دانشی اضافه نشده است.</p>';
    return;
  }
  knowledge.forEach((text, idx) => {
    const div = document.createElement("div");
    div.className = "k-item";
    const span = document.createElement("span");
    span.className = "k-text";
    span.textContent = text;
    const del = document.createElement("button");
    del.className = "k-del";
    del.textContent = "✕";
    del.onclick = () => { knowledge.splice(idx, 1); saveKnowledge(); renderKnowledge(); };
    div.appendChild(span);
    div.appendChild(del);
    kList.appendChild(div);
  });
}

function addKnowledge() {
  const text = kInput.value.trim();
  if (!text) return;
  knowledge.push(text);
  saveKnowledge();
  kInput.value = "";
  renderKnowledge();
}

function toggleKnowledge() { kPanel.classList.toggle("open"); }

function renderMessages() {
  messagesEl.innerHTML = "";
  history.forEach(m => {
    const div = document.createElement("div");
    div.className = "msg " + m.role;
    const textSpan = document.createElement("span");
    textSpan.textContent = m.text;
    div.appendChild(textSpan);
    if (m.model && m.role === "assistant") {
      const meta = document.createElement("span");
      meta.className = "meta";
      meta.textContent = "مدل: " + m.model;
      div.appendChild(meta);
    }
    messagesEl.appendChild(div);
  });
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function addMessage(text, role, save = true, model = null) {
  const div = document.createElement("div");
  div.className = "msg " + role;
  const textSpan = document.createElement("span");
  textSpan.textContent = text;
  div.appendChild(textSpan);
  if (model && role === "assistant") {
    const meta = document.createElement("span");
    meta.className = "meta";
    meta.textContent = "مدل: " + model;
    div.appendChild(meta);
  }
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  if (save) {
    const entry = { role, text };
    if (model) entry.model = model;
    history.push(entry);
    saveHistory();
  }
  return div;
}

async function sendMessage() {
  const text = inputEl.value.trim();
  if (!text) return;
  inputEl.value = "";
  sendBtn.disabled = true;

  const model = selectedModel;
  addMessage(text, "user");
  const typingDiv = addMessage("در حال فکر کردن...", "assistant", false);
  typingDiv.classList.add("typing");

  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: text, knowledge: knowledge, model: model })
    });
    const data = await res.json();
    typingDiv.remove();
    if (!res.ok) {
      addMessage("خطا: " + JSON.stringify(data.error || data), "error");
    } else {
      addMessage(data.answer || "(پاسخی دریافت نشد)", "assistant", true, model);
    }
  } catch (e) {
    typingDiv.remove();
    addMessage("خطای شبکه: " + e.message, "error");
  } finally {
    sendBtn.disabled = false;
    inputEl.focus();
  }
}

function clearChat() {
  if (confirm("همه‌ی پیام‌ها پاک شوند؟")) {
    history = [];
    saveHistory();
    messagesEl.innerHTML = "";
  }
}

function exportPdf() {
  if (history.length === 0) {
    alert("گفتگویی برای خروجی وجود ندارد.");
    return;
  }
  window.print();
}

async function shareChat() {
  if (history.length === 0) {
    alert("گفتگویی برای اشتراک‌گذاری وجود ندارد.");
    return;
  }
  const text = history
    .map(m => (m.role === "user" ? "👤 شما:\n" : "🤖 کاویرا:\n") + m.text)
    .join("\n\n---\n\n");

  if (navigator.share) {
    try {
      await navigator.share({ title: "گفتگوی کاویرا", text: text });
    } catch (e) {}
  } else {
    try {
      await navigator.clipboard.writeText(text);
      alert("گفتگو در حافظه کپی شد. می‌توانید در هر برنامه‌ای پیست کنید.");
    } catch (e) {
      alert("اشتراک‌گذاری در این مرورگر پشتیبانی نمی‌شود.");
    }
  }
}

function toggleMic() {
  if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
    alert("ورود صوتی در این مرورگر پشتیبانی نمی‌شود. لطفاً از Chrome استفاده کنید.");
    return;
  }

  if (isRecording) {
    if (recognition) recognition.stop();
    return;
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SR();
  recognition.lang = "fa-IR";
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  const startValue = inputEl.value;

  recognition.onstart = () => {
    isRecording = true;
    micBtn.classList.add("recording");
    micBtn.textContent = "⏹";
    inputEl.placeholder = "🎤 در حال شنیدن...";
  };

  recognition.onresult = (event) => {
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    inputEl.value = (startValue ? startValue + " " : "") + transcript;
  };

  recognition.onerror = (event) => {
    if (event.error !== "aborted") {
      alert("خطای میکروفون: " + event.error);
    }
  };

  recognition.onend = () => {
    isRecording = false;
    micBtn.classList.remove("recording");
    micBtn.textContent = "🎤";
    inputEl.placeholder = "سؤال خود را بنویسید یا با میکروفون بگویید...";
    inputEl.focus();
  };

  recognition.start();
}

inputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

modelSelect.value = selectedModel;
renderKnowledge();
renderMessages();
</script>
</body>
</html>

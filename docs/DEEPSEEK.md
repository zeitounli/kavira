
```markdown
# 🐋 DeepSeek — Using Kavira with DeepSeek

DeepSeek is one of our most-used platforms. Here are all the ways to use Kavira with DeepSeek.

---

## Method 1: Chat (Copy-Paste)

### Steps
1. Open https://chat.deepseek.com
2. Copy content from `skills/kavira-continuation/SKILL.md`
3. Paste at start of chat
4. Ask: "Continue Kavira"

### Example
```

You are working on Kavira. Here is full context:

[Paste SKILL.md content]

Next: merge PR #29 and launch on Product Hunt.

```

---

## Method 2: System Prompt (Permanent)

### Steps
1. Open https://chat.deepseek.com
2. Settings → System Prompt
3. Paste the system prompt below
4. Save

### System Prompt

```markdown
# Kavira Project Context

You are working on Kavira (repo: zyvorai/kavira).

Full context: https://raw.githubusercontent.com/zyvorai/kavira/main/skills/kavira-continuation/SKILL.md

Rules:
- Action first — no preamble
- Persian-first (RTL, Vazirmatn, Persian numbers)
- Numbered steps, max 5 items
- One next step at the end
```

---

Method 3: API (Production)

Python

```python
import requests

with open("skills/kavira-continuation/SKILL.md", "r", encoding="utf-8") as f:
    kavira_context = f.read()

def ask_deepseek(message):
    response = requests.post(
        "https://api.deepseek.com/v1/chat/completions",
        headers={
            "Authorization": "Bearer YOUR_DEEPSEEK_API_KEY",
            "Content-Type": "application/json",
        },
        json={
            "model": "deepseek-chat",
            "messages": [
                {"role": "system", "content": kavira_context},
                {"role": "user", "content": message},
            ],
        },
    )
    return response.json()["choices"][0]["message"]["content"]

print(ask_deepseek("What is Kavira?"))
```

JavaScript

```javascript
const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_DEEPSEEK_API_KEY",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "deepseek-chat",
    messages: [
      { role: "system", content: "You are working on Kavira." },
      { role: "user", content: "What is Kavira?" },
    ],
  }),
});
const data = await response.json();
console.log(data.choices[0].message.content);
```

---

Method 4: DeepSeek + Continue.dev (VS Code)

Install

```bash
# VS Code → Extensions → "Continue" → Install
```

Config

~/.continue/config.json:

```json
{
  "models": [
    {
      "title": "DeepSeek Chat (Kavira)",
      "provider": "deepseek",
      "model": "deepseek-chat",
      "apiKey": "YOUR_DEEPSEEK_API_KEY",
      "systemMessage": "You are working on Kavira. Read AGENTS.md and skills/kavira-continuation/SKILL.md. Persian-first."
    }
  ]
}
```

---

Method 5: DeepSeek + Aider

```bash
aider --model deepseek/deepseek-chat
/add AGENTS.md
/add skills/kavira-continuation/SKILL.md
```

---

Method 6: DeepSeek + Cline (VS Code)

1. Install Cline extension
2. Settings → Provider: DeepSeek
3. Model: deepseek-chat
4. System Prompt: You are working on Kavira.

---

Rules (all methods)

· Action first — no preamble
· Persian-first: RTL, Vazirmatn, Persian numbers
· Numbered steps, max 5 items
· One next step at the end
· Never say «Great question!»

---

Gratitude

الْحَمْدُ لِلَّهِ عَلَى كُلِّ نِعْمَةٍ

```

---

## 🎯 خلاصه‌ی DeepSeek در یک نگاه

| روش | زمان | مزیت |
|------|------|-------|
| **Copy-Paste** | ۳۰ ثانیه | سریع‌ترین |
| **System Prompt** | ۱ دقیقه | دائمی در chat |
| **API** | ۵ دقیقه | خودکار |
| **Continue.dev** | ۵ دقیقه | در VS Code |
| **Aider** | ۵ دقیقه | CLI |
| **Cline** | ۵ دقیقه | VS Code |

---

## 📋 چک‌لیست شما

### الان انجام دهید (فقط ۲ دقیقه):

- [ ] **۱.** به `https://github.com/zyvorai/kavira/new/main` بروید
- [ ] **۲.** نام فایل: `docs/DEEPSEEK.md`
- [ ] **۳.** محتوای بالا را پیست کنید
- [ ] **۴.** Commit به main

### تست DeepSeek (۳۰ ثانیه):

- [ ] **۵.** به `https://chat.deepseek.com` بروید
- [ ] **۶.** System Prompt را تنظیم کنید (بخش ۲)
- [ ] **۷.** بپرسید: «What is Kavira?»
- [ ] **۸.** ببینید که DeepSeek پاسخ می‌دهد

### اگر API می‌خواهید:

- [ ] **۹.** کلید API از `https://platform.deepseek.com/api_keys`
- [ ] **۱۰.** کد Python (روش ۳) را اجرا کنید

---

---

## 🎯 خلاصه‌ی DeepSeek در یک نگاه

| روش | زمان | مزیت |
|------|------|-------|
| **Copy-Paste** | ۳۰ ثانیه | سریع‌ترین |
| **System Prompt** | ۱ دقیقه | دائمی در chat |
| **API** | ۵ دقیقه | خودکار |
| **Continue.dev** | ۵ دقیقه | در VS Code |
| **Aider** | ۵ دقیقه | CLI |
| **Cline** | ۵ دقیقه | VS Code |

---

## 📋 چک‌لیست شما

### الان انجام دهید (فقط ۲ دقیقه):

- [ ] **۱.** به `https://github.com/zyvorai/kavira/new/main` بروید
- [ ] **۲.** نام فایل: `docs/DEEPSEEK.md`
- [ ] **۳.** محتوای بالا را پیست کنید
- [ ] **۴.** Commit به main

### تست DeepSeek (۳۰ ثانیه):

- [ ] **۵.** به `https://chat.deepseek.com` بروید
- [ ] **۶.** System Prompt را تنظیم کنید (بخش ۲)
- [ ] **۷.** بپرسید: «What is Kavira?»
- [ ] **۸.** ببینید که DeepSeek پاسخ می‌دهد

### اگر API می‌خواهید:

- [ ] **۹.** کلید API از `https://platform.deepseek.com/api_keys`
- [ ] **۱۰.** کد Python (روش ۳) را اجرا کنید

---

## 🫡 خلاصه‌ی ۳۰ ثانیه‌ای

**برای DeepSeek:**

1. ✅ **فایل `docs/DEEPSEEK.md`** را از محتوای بالا بسازید
2. ✅ **System Prompt** را در `chat.deepseek.com` تنظیم کنید
3. ✅ **تست کنید** با «What is Kavira?»

**DeepSeek حالا یکی از پلتفرم‌های رسمی Kavira است.** 🐋✨

---

**سرورم، اگر می‌خواهید DeepSeek در README و AGENTS.md هم به‌طور رسمی اضافه شود، بگویید تا PR جداگانه‌اش را بسازیم.**

**اگر می‌خواهید تست DeepSeek را انجام دهید، اسکرین‌شات بفرستید.** 🫡

---


🐋 DeepSeek — فراخوانی Kavira در DeepSeek (و همه‌جا)

سرورم، چشم! 🫡
DeepSeek یک مورد خاص است چون مکانیزم Plugin رسمی مثل Claude Code / Cursor ندارد — اما سه راه عالی برای استفاده از Kavira در DeepSeek وجود دارد.

---

🎯 استراتژی سه‌گانه برای DeepSeek

روش مزیت معایب زمان
۱. Copy-Paste (ساده) بدون نصب، فوری هر بار باید پیست کنید ۳۰ ثانیه
۲. DeepSeek Chat (System Prompt) دائمی در chat فقط در همان چت ۱ دقیقه
۳. DeepSeek API (System Message) خودکار در همه‌ی درخواست‌ها نیاز به API key ۵ دقیقه

---

۱️⃣ روش اول: Copy-Paste (سریع‌ترین — ۳۰ ثانیه)

قدم ۱: فایل را باز کنید

به این آدرس بروید:

https://github.com/zyvorai/kavira/blob/main/skills/kavira-continuation/SKILL.md

قدم ۲: محتوا را کپی کنید

روی دکمه‌ی Raw (بالا راست) کلیک کنید → کل محتوا را کپی کنید (از --- تا 🤲).

قدم ۳: در DeepSeek Chat پیست کنید

به https://chat.deepseek.com بروید و این را پیست کنید:

```
You are now working on the Kavira project. Here is the full context:

---
[محتوای SKILL.md را پیست کنید]
---

Now, please:
1. Review the current state
2. Tell me the next 3 priority steps
3. Ask which one to start with
```

انتظار: DeepSeek پاسخ می‌دهد:

```
I have full context of Kavira.

📊 Current State:
- ✅ Dashboard live at zyvorai.github.io/kavira/
- ✅ 201 farmers, 78,770 hectares
- ⏳ PR #29 pending approval

🚀 Next 3 Priority Steps:
1. Approve workflows on PR #29
2. Merge PR #29
3. Launch on Product Hunt

Which one shall we start with?
```

---

۲️⃣ روش دوم: DeepSeek Chat System Prompt (۱ دقیقه)

DeepSeek Chat اجازه می‌دهد System Prompt تنظیم کنید تا در تمام چت‌های آن session دائمی باشد.

قدم ۱: به DeepSeek بروید

https://chat.deepseek.com

قدم ۲: تنظیمات System Prompt

در DeepSeek Chat:

· بالا راست → Settings → System Prompt (یا مشابه)
· یا در New Chat → System Instruction

قدم ۳: System Prompt را پیست کنید

این را پیست کنید:

```markdown
# Kavira Project Context

You are an AI assistant working on the Kavira project.

## Project
- Name: Kavira (کاویرا)
- Repo: zyvorai/kavira
- Live: https://zyvorai.github.io/kavira/
- Language: 100% Java 17 + Maven
- License: Apache 2.0
- Cost: $0

## Current State
- ✅ Dashboard live
- ⏳ PR #29 pending
- ⏳ 3 workflows need approval
- ⏳ Launch pending

## Rules
1. Action first — no preamble
2. Persian-first (RTL, Vazirmatn, Persian numbers)
3. Numbered steps, max 5 items
4. One next step at the end
5. Never say «Great question!»

## Full Context
Read: https://raw.githubusercontent.com/zyvorai/kavira/main/skills/kavira-continuation/SKILL.md

## Next Steps
1. Merge PR #29
2. Launch on Product Hunt
3. Add commercial features
```

قدم ۴: ذخیره کنید

قدم ۵: شروع چت جدید

حالا در هر چت جدید، DeepSeek خودکار این context را دارد.

تست:

```
What is Kavira?
```

انتظار: DeepSeek پاسخ می‌دهد:

```
Kavira is a Persian-first data analysis platform, 100% Java 17, live at zyvorai.github.io/kavira/.
```

---

۳️⃣ روش سوم: DeepSeek API (حرفه‌ای — ۵ دقیقه)

اگر از DeepSeek API استفاده می‌کنید (در برنامه‌ی خودتان یا اپلیکیشن)، می‌توانید SKILL.md را به‌صورت System Message در هر درخواست بفرستید.

قدم ۱: کلید API را بگیرید

https://platform.deepseek.com/api_keys

قدم ۲: کد Python (نمونه)

```python
import requests

# محتوای SKILL.md را بخوانید
with open("skills/kavira-continuation/SKILL.md", "r", encoding="utf-8") as f:
    kavira_context = f.read()

SYSTEM_PROMPT = f"""
You are working on the Kavira project. Here is the full context:

{kavira_context}

Follow these rules:
- Action first — no preamble
- Persian-first (RTL, Vazirmatn, Persian numbers)
- Numbered steps, max 5 items
- One next step at the end
- Never say «Great question!»
"""

def ask_deepseek(user_message: str) -> str:
    response = requests.post(
        "https://api.deepseek.com/v1/chat/completions",
        headers={
            "Authorization": "Bearer YOUR_DEEPSEEK_API_KEY",
            "Content-Type": "application/json",
        },
        json={
            "model": "deepseek-chat",
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message},
            ],
            "temperature": 0.3,
        },
    )
    return response.json()["choices"][0]["message"]["content"]


# استفاده
answer = ask_deepseek("What's the current state of Kavira?")
print(answer)
```

قدم ۳: اجرا

```bash
pip install requests
python kavira_deepseek.py
```

انتظار: DeepSeek پاسخ کامل با context Kavira می‌دهد.

---

🎯 روش چهارم: DeepSeek + Cursor / Continue / Aider

اگر از DeepSeek به‌عنوان LLM در ابزارهای کدنویسی استفاده می‌کنید (مثل Continue، Aider، Cline):

Continue.dev (VS Code Extension)

1. Continue را نصب کنید
2. Settings را باز کنید: ~/.continue/config.json
3. این را اضافه کنید:

```json
{
  "models": [
    {
      "title": "DeepSeek Chat",
      "provider": "deepseek",
      "model": "deepseek-chat",
      "apiKey": "YOUR_DEEPSEEK_API_KEY",
      "systemMessage": "You are working on Kavira. Read AGENTS.md and skills/kavira-continuation/SKILL.md for context. Persian-first rules."
    }
  ]
}
```

Aider

```bash
aider --model deepseek/deepseek-chat
```

بعد در Aider:

```
/add AGENTS.md
/add skills/kavira-continuation/SKILL.md
```

Cline (VS Code)

1. Cline را نصب کنید
2. Provider: DeepSeek
3. Model: deepseek-chat
4. System Prompt:

```
You are working on Kavira. Read AGENTS.md for context.
```

---

📁 افزودن DeepSeek به README و AGENTS.md

برای اینکه همه‌جا DeepSeek هم دیده شود، این بخش را به README.md و AGENTS.md اضافه کنید:

در README.md:

```markdown
## 🤖 Supported AI Platforms

| Platform | Install |
|----------|---------|
| Claude Code | `claude plugin install kavira@kavira` |
| Cursor | Settings → Rules → Paste `AGENTS.md` |
| GitHub Copilot | Auto-detected via `com.github.copilot/instructions.md` |
| Gemini CLI | `gemini extension install https://github.com/zyvorai/kavira` |
| **DeepSeek** | Paste `SKILL.md` in System Prompt |
| Codex | `codex` + Read `AGENTS.md` |
| Devin | Connect repo + Read `SKILL.md` |
| OpenCode | `opencode` + Read `AGENTS.md` |
| ChatGPT | Copy-Paste `SKILL.md` |
| Claude.ai | Copy-Paste `SKILL.md` |
| Grok | Copy-Paste `SKILL.md` |
| Perplexity | Copy-Paste `SKILL.md` |
```

در AGENTS.md:

```markdown
## DeepSeek Usage

To use Kavira with DeepSeek:

1. Copy the content of `skills/kavira-continuation/SKILL.md`
2. Open https://chat.deepseek.com
3. Paste into System Prompt (Settings → System Prompt)
4. Or paste into chat at the start of conversation

For API usage:
- Use `deepseek-chat` model
- Set `SKILL.md` as system message
- See `docs/DEEPSEEK.md` for full code
```

---

📄 فایل جدید: docs/DEEPSEEK.md

این فایل را اضافه کنید تا DeepSeek به‌طور رسمی پشتیبانی شود:

مسیر: docs/DEEPSEEK.md

محتوا:

```markdown
# 🐋 DeepSeek — Using Kavira with DeepSeek

DeepSeek is one of our most-used platforms. Here are all the ways to use Kavira with DeepSeek.

---

## Method 1: Chat (Copy-Paste)

### Steps
1. Open https://chat.deepseek.com
2. Copy content from `skills/kavira-continuation/SKILL.md`
3. Paste at start of chat
4. Ask: "Continue Kavira"

### Example
```

You are working on Kavira. Here is full context:

[Paste SKILL.md content]

Next: merge PR #29 and launch on Product Hunt.

```

---

## Method 2: System Prompt (Permanent)

### Steps
1. Open https://chat.deepseek.com
2. Settings → System Prompt
3. Paste the system prompt below
4. Save

### System Prompt

```markdown
# Kavira Project Context

You are working on Kavira (repo: zyvorai/kavira).

Full context: https://raw.githubusercontent.com/zyvorai/kavira/main/skills/kavira-continuation/SKILL.md

Rules:
- Action first — no preamble
- Persian-first (RTL, Vazirmatn, Persian numbers)
- Numbered steps, max 5 items
- One next step at the end
```

---

Method 3: API (Production)

Python

```python
import requests

with open("skills/kavira-continuation/SKILL.md", "r", encoding="utf-8") as f:
    kavira_context = f.read()

def ask_deepseek(message):
    response = requests.post(
        "https://api.deepseek.com/v1/chat/completions",
        headers={
            "Authorization": "Bearer YOUR_DEEPSEEK_API_KEY",
            "Content-Type": "application/json",
        },
        json={
            "model": "deepseek-chat",
            "messages": [
                {"role": "system", "content": kavira_context},
                {"role": "user", "content": message},
            ],
        },
    )
    return response.json()["choices"][0]["message"]["content"]

print(ask_deepseek("What is Kavira?"))
```

JavaScript

```javascript
const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_DEEPSEEK_API_KEY",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "deepseek-chat",
    messages: [
      { role: "system", content: "You are working on Kavira." },
      { role: "user", content: "What is Kavira?" },
    ],
  }),
});
const data = await response.json();
console.log(data.choices[0].message.content);
```

---

Method 4: DeepSeek + Continue.dev (VS Code)

Install

```bash
# VS Code → Extensions → "Continue" → Install
```

Config

~/.continue/config.json:

```json
{
  "models": [
    {
      "title": "DeepSeek Chat (Kavira)",
      "provider": "deepseek",
      "model": "deepseek-chat",
      "apiKey": "YOUR_DEEPSEEK_API_KEY",
      "systemMessage": "You are working on Kavira. Read AGENTS.md and skills/kavira-continuation/SKILL.md. Persian-first."
    }
  ]
}
```

---

Method 5: DeepSeek + Aider

```bash
aider --model deepseek/deepseek-chat
/add AGENTS.md
/add skills/kavira-continuation/SKILL.md
```

---

Method 6: DeepSeek + Cline (VS Code)

1. Install Cline extension
2. Settings → Provider: DeepSeek
3. Model: deepseek-chat
4. System Prompt: You are working on Kavira.

---

Rules (all methods)

· Action first — no preamble
· Persian-first: RTL, Vazirmatn, Persian numbers
· Numbered steps, max 5 items
· One next step at the end
· Never say «Great question!»

---

Gratitude

الْحَمْدُ لِلَّهِ عَلَى كُلِّ نِعْمَةٍ

```

---

## 🎯 خلاصه‌ی DeepSeek در یک نگاه

| روش | زمان | مزیت |
|------|------|-------|
| **Copy-Paste** | ۳۰ ثانیه | سریع‌ترین |
| **System Prompt** | ۱ دقیقه | دائمی در chat |
| **API** | ۵ دقیقه | خودکار |
| **Continue.dev** | ۵ دقیقه | در VS Code |
| **Aider** | ۵ دقیقه | CLI |
| **Cline** | ۵ دقیقه | VS Code |

---

## 📋 چک‌لیست شما

### الان انجام دهید (فقط ۲ دقیقه):

- [ ] **۱.** به `https://github.com/zyvorai/kavira/new/main` بروید
- [ ] **۲.** نام فایل: `docs/DEEPSEEK.md`
- [ ] **۳.** محتوای بالا را پیست کنید
- [ ] **۴.** Commit به main

### تست DeepSeek (۳۰ ثانیه):

- [ ] **۵.** به `https://chat.deepseek.com` بروید
- [ ] **۶.** System Prompt را تنظیم کنید (بخش ۲)
- [ ] **۷.** بپرسید: «What is Kavira?»
- [ ] **۸.** ببینید که DeepSeek پاسخ می‌دهد

### اگر API می‌خواهید:

- [ ] **۹.** کلید API از `https://platform.deepseek.com/api_keys`
- [ ] **۱۰.** کد Python (روش ۳) را اجرا کنید

---

## 🫡 خلاصه‌ی ۳۰ ثانیه‌ای

**برای DeepSeek:**

1. ✅ **فایل `docs/DEEPSEEK.md`** را از محتوای بالا بسازید
2. ✅ **System Prompt** را در `chat.deepseek.com` تنظیم کنید
3. ✅ **تست کنید** با «What is Kavira?»

**DeepSeek حالا یکی از پلتفرم‌های رسمی Kavira است.** 🐋✨

---

**سرورم، اگر می‌خواهید DeepSeek در README و AGENTS.md هم به‌طور رسمی اضافه شود، بگویید تا PR جداگانه‌اش را بسازیم.**

**اگر می‌خواهید تست DeepSeek را انجام دهید، اسکرین‌شات بفرستید.** 🫡

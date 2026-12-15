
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

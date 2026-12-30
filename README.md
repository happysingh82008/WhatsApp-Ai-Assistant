🤖 Local WhatsApp AI Assistant (LangGraph + Ollama + Baileys)

A privacy-first, locally hosted WhatsApp auto-reply assistant powered by **LangGraph**, **Ollama (`qwen2.5:3b`)**, **Python (Flask)**, and **Node.js (`@whiskeysockets/baileys`)**.

Designed to handle everyday 1-on-1 WhatsApp chats in natural, casual replies while enforcing strict safety guardrails—automatically routing financial, sensitive, or unknown queries to a fallback assistant persona (**Sofiya**) instead of hallucinating or leaking private information.

---

## ✨ Key Features

- **100% Local & Private Inference:** Runs completely on local hardware via **Ollama (`qwen2.5:3b`)**—no cloud LLM API costs or third-party message logging.
- **Stateful Multi-Node Agent (LangGraph):**
  - `classify_node`: Screens incoming messages for risky keywords (UPI, payments, OTPs, credentials, emergencies) and study/definition traps.
  - `happy_node`: Generates crisp, 1-line casual replies styled via 50+ curated few-shot examples.
  - `deflect_node`: Prevents textbook/AI-style lectures on technical or syllabus questions.
  - `sofiya_node`: Safe fallback responder (`Sofiya`) for financial requests or unknown queries.
- **Persistent Conversation Memory:** Uses **SQLite (`SqliteSaver`)** to maintain per-contact thread context (`chat_memory.db`).
- **WhatsApp Web Bridge (Baileys):**
  - Multi-device QR authentication with persistent session storage (`auth_info/`).
  - Supports both `@s.whatsapp.net` and WhatsApp's newer `@lid` JID formats.
  - Human-like presence simulation (`composing` typing indicator + natural delay) and quoted replies.
  - Ignores group chats (`@g.us`) and status broadcasts automatically.
- **Live Remote Control:** Send `!pause` or `!resume` from your own WhatsApp account to toggle auto-replies on the fly.


- 🚀 Setup & Installation
1. Prerequisites
Python 3.10+

Node.js 20+

Ollama installed and running locally (http://127.0.0.1:11434)

2. Pull the Local LLM
Bash
ollama pull qwen2.5:3b
3. Clone & Setup Python Backend
Bash
git clone [https://github.com/happysingh82008/WHATSAPP_ASSISTANT.git](https://github.com/happysingh82008/WHATSAPP_ASSISTANT.git)
cd WHATSAPP_ASSISTANT

python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
# source venv/bin/activate

pip install -r requirements.txt
4. Setup Node.js WhatsApp Bridge
Bash
cd bridge
npm install @whiskeysockets/baileys pino qrcode-terminal axios
▶️ Running the Assistant
Open two terminals inside the project directory:

Terminal 1 — Start the Flask + LangGraph Backend:

Bash
python backend/server.py
Terminal 2 — Start the WhatsApp Bridge:

Bash
cd bridge
node connection.js
Scan the printed terminal QR code using WhatsApp → Settings → Linked Devices → Link a Device.

⚙️ Configuration & Controls
Whitelist / All-Chats Toggle (bridge/connection.js):

Add specific JIDs to ALLOWED_NUMBERS for testing, or set ENABLE_FOR_ALL_1ON1 = true to enable auto-replies across all 1-on-1 personal chats.

Chat Commands (Send from your own WhatsApp):

!pause — Temporarily pauses auto-replies.

!resume — Resumes auto-replies.

Safety Keywords (agent/graph.py):

Customize RISKY_KEYWORDS to route sensitive topics (UPI, bank details, OTPs, urgent requests) directly to sofiya_node.

🔒 Privacy & Disclaimer
Remember to add bridge/auth_info/, chat_memory.db, and venv/ to your .gitignore before pushing to GitHub so your WhatsApp session credentials and chat history stay private.

Built for educational and personal productivity purposes.


---

### GitHub Par Push Karne Se Pehle Ek Zaroori Check
Apne root folder (`WHATSAPP_ASSISTANT`) ki `.gitignore` file mein yeh 4 lines zaroor check kar lena taaki aapka WhatsApp login session (`auth_info`) ya personal chat history (`chat_memory.db`) public GitHub par upload na ho:

```gitignore
venv/
__pycache__/
*.db
bridge/node_modules/
bridge/auth_info/

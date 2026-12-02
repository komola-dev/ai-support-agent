# 🤖 AI Customer Support Chatbot with Knowledge Base (RAG)

A production-style **Retrieval-Augmented Generation (RAG)** support assistant that answers customer questions **only from your company's knowledge base**, cites its sources, and hands the conversation to a **human agent in Telegram** when it doesn't know the answer.

It runs locally with **one command**. No build step, no vector database, and no API key needed to try it.

![Node.js](https://img.shields.io/badge/Node.js-22.5%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![SQLite](https://img.shields.io/badge/SQLite-built--in-003B57?logo=sqlite)
![OpenAI](https://img.shields.io/badge/OpenAI-gpt--4o--mini-412991?logo=openai)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-CDN-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

### 💬 Client Chat Widget
- Modern chat UI with conversation history (kept between page reloads)
- **"AI is typing…"** indicator and quick-reply suggestion chips
- Every answer shows **source badges**: the knowledge-base articles it was built from
- **No hallucinations by design.** If nothing relevant is found, the bot says so and shows a **Connect to Human Agent** button
- **Human handoff → Telegram**: the customer's question, optional name/contact and recent transcript are sent to your support chat instantly

### 📚 Knowledge Base Admin
- Add articles and company rules (Title + Content, Markdown supported)
- **Drag-and-drop upload** of `.txt` / `.md` files (title taken from the first `# Heading` or the file name)
- Document list with source labels, chunk count, full-text viewer, filter and delete
- Changes apply **instantly**, with no re-indexing step
- Ships with **3 demo articles** for a fictional IT & logistics company (pricing, delivery times, returns & warranty), so the bot works out of the box

### 🌍 Bilingual UI
- English interface with a one-click **Russian** switch
- Russian questions work against an English knowledge base, even in Demo mode (built-in RU→EN concept mapping)

---

## 🧠 How the RAG pipeline works

```
Customer question
      │
      ▼
1. Normalize ── stop-words · light stemming (EN/RU) · synonyms · RU→EN concepts
      │
      ▼
2. Retrieve ── BM25 ranking over SQLite chunks + section/title boosts
      │          + "coverage" check (IDF-weighted share of question concepts found)
      ▼
3. Relevant? ──── no ──▶ polite "I don't know" + [Connect to Human Agent] ──▶ Telegram
      │ yes
      ▼
4. Generate
   • OPENAI_API_KEY set → gpt-4o-mini, strict system prompt: answer ONLY from the excerpts
   • no key (Demo mode) → structured extractive answer built from the best chunks
      │
      ▼
Answer + source citations
```

**Chunking:** every `## Heading` in an article starts a new chunk, and long sections are split at around 700 characters. Small, titled chunks make retrieval precise and citations meaningful.

**False-positive protection:** a question like *"Do you sell pizza?"* shares the word *sell* with the returns policy. Plain keyword search would answer it anyway. The **coverage** score sees that the key concept (*pizza*) is missing and routes the customer to a human instead.

**Two-layer grounding in OpenAI mode:** the model only ever sees retrieved excerpts. If they don't contain the answer, it must return a special `[[NO_ANSWER]]` token, which the server turns into a human handoff.

---

## 🚀 Quick start

**Requirements:** Node.js **22.5+** (uses the built-in `node:sqlite` module, so there's no native compilation).

```bash
git clone <your-repo-url> ai-support-agent
cd ai-support-agent
npm install
cp .env.example .env      # optional: add OpenAI / Telegram keys
npm start
```

Open **http://localhost:3001**

> Without any keys the app runs in **Demo mode**: retrieval and answers work fully offline.

---

## ⚙️ Configuration (`.env`)

| Variable | Required | Description |
|---|---|---|
| `PORT` | no | Web server port (default `3001`) |
| `OPENAI_API_KEY` | no | Enables generative answers via OpenAI. Leave empty for Demo mode |
| `OPENAI_MODEL` | no | Default `gpt-4o-mini` |
| `TELEGRAM_BOT_TOKEN` | for handoff | Bot token from [@BotFather](https://t.me/BotFather) |
| `TELEGRAM_CHAT_ID` | for handoff | Chat / group ID where support requests arrive |

**Getting a Telegram chat ID:** message your bot, then open
`https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `message.chat.id`.

---

## 🔌 REST API

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/chat` | `{ message, history?, lang? }` → `{ reply, sources[], needsHuman, mode, latencyMs }` |
| `POST` | `/api/handoff` | `{ question, name?, contact?, history? }` → forwards to Telegram |
| `GET` | `/api/documents` | List knowledge-base documents |
| `GET` | `/api/documents/:id` | Get the full document |
| `POST` | `/api/documents` | `{ title, content, source? }` → add and chunk a document |
| `DELETE` | `/api/documents/:id` | Delete a document and its chunks |
| `GET` | `/api/config` | AI mode, Telegram status, KB stats |

Example:

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"How long does express delivery take?"}'
```

---

## 🗂 Project structure

```
ai-support-agent/
├── server.js            # Express app & REST API
├── src/
│   ├── db.js            # SQLite schema (documents, chunks, handoffs) + auto-seeding
│   ├── retrieval.js     # Chunking, normalization, BM25 + coverage ranking
│   ├── ai.js            # Answer generation: OpenAI (grounded) or Demo mode
│   ├── telegram.js      # Human handoff to Telegram
│   └── seed.js          # 3 demo articles (fictional "NorthStar Logistics")
├── public/
│   ├── index.html       # UI (Tailwind CSS via CDN)
│   └── app.js           # Vanilla JS: chat widget, admin panel, i18n EN/RU
├── knowledge.db         # created automatically on first run
├── .env.example
└── package.json         # single runtime dependency: express
```

---

## 🧪 Try these questions

| Question | Expected behaviour |
|---|---|
| *How much does the Business plan cost?* | $99/month, cites **Pricing & Subscription Plans** |
| *How long does delivery take?* | Standard 3–5 days / Express 1–2 days |
| *How do I return an item?* | 30-day window and return steps |
| *Что покрывает гарантия?* | Russian question → finds the **Warranty** section |
| *Do you sell pizza?* | Honest "not found" → **Connect to Human Agent** → Telegram |

---

## 🛣 Possible extensions

- Embedding-based semantic search (OpenAI `text-embedding-3-small` + cosine similarity in SQLite)
- Streaming responses (SSE)
- Embeddable `<script>` widget for any website
- Admin authentication and analytics of unanswered questions
- PDF / DOCX / website-crawl ingestion
- Integrations with WhatsApp, Slack, Intercom, Zendesk or HubSpot

---

## 📄 License

MIT. Free to use as a starting point for your own support bot.

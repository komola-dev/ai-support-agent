// Entry point: Express server, REST API and static frontend.
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Load .env (built into Node.js 21.7+, no dotenv package needed)
try {
  process.loadEnvFile();
} catch {
  console.warn('[env] .env not found — running with defaults (Demo mode, no Telegram).');
}

const { addDocument, listDocuments, getDocument, deleteDocument, stats, logHandoff } = await import('./src/db.js');
const { answer, getAiMode } = await import('./src/ai.js');
const { sendHandoff, isTelegramConfigured } = await import('./src/telegram.js');

const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(here, 'public')));

const MAX_TITLE = 200;
const MAX_CONTENT = 200_000;

// --- Config & stats (badges in the UI) ---
app.get('/api/config', (req, res) => {
  res.json({
    aiMode: getAiMode(),
    model: getAiMode() === 'openai' ? process.env.OPENAI_MODEL || 'gpt-4o-mini' : 'local-retrieval',
    telegram: isTelegramConfigured(),
    stats: stats(),
  });
});

// --- Knowledge base CRUD ---
app.get('/api/documents', (req, res) => res.json(listDocuments()));

app.get('/api/documents/:id', (req, res) => {
  const doc = getDocument(Number(req.params.id));
  if (!doc) return res.status(404).json({ error: 'Document not found' });
  res.json(doc);
});

app.post('/api/documents', (req, res) => {
  const title = String(req.body.title || '').trim();
  const content = String(req.body.content || '').trim();
  const source = req.body.source === 'upload' ? 'upload' : 'manual';
  if (!title || !content) return res.status(400).json({ error: 'Title and content are required' });
  if (title.length > MAX_TITLE) return res.status(400).json({ error: `Title is too long (max ${MAX_TITLE})` });
  if (content.length > MAX_CONTENT) return res.status(400).json({ error: 'Content is too large (max 200 KB)' });
  res.status(201).json(addDocument({ title, content, source }));
});

app.delete('/api/documents/:id', (req, res) => {
  if (!deleteDocument(Number(req.params.id))) return res.status(404).json({ error: 'Document not found' });
  res.json({ ok: true });
});

// --- Chat (RAG) ---
app.post('/api/chat', async (req, res) => {
  const message = String(req.body.message || '').trim().slice(0, 2000);
  const lang = req.body.lang === 'ru' ? 'ru' : 'en';
  const history = Array.isArray(req.body.history)
    ? req.body.history
        .filter((h) => h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string')
        .slice(-10)
    : [];
  if (!message) return res.status(400).json({ error: 'Message is required' });

  try {
    const started = Date.now();
    const result = await answer(message, history, lang);
    delete result.debug;
    res.json({ ...result, latencyMs: Date.now() - started });
  } catch (err) {
    console.error('[chat]', err);
    res.status(500).json({ error: 'Failed to generate an answer' });
  }
});

// --- Human handoff → Telegram ---
app.post('/api/handoff', async (req, res) => {
  const question = String(req.body.question || '').trim().slice(0, 2000);
  const name = String(req.body.name || '').trim().slice(0, 100);
  const contact = String(req.body.contact || '').trim().slice(0, 150);
  const history = Array.isArray(req.body.history) ? req.body.history.slice(-6) : [];
  if (!question) return res.status(400).json({ error: 'Question is required' });

  const result = await sendHandoff({ question, name, contact, history });
  logHandoff({ question, name, contact, delivered: result.ok });
  if (!result.ok) console.warn('[telegram]', result.error);
  res.status(result.ok ? 200 : 502).json(result);
});

app.listen(PORT, () => {
  console.log(`\n🤖 AI Support Agent running at http://localhost:${PORT}`);
  console.log(`   AI mode:  ${getAiMode() === 'openai' ? 'OpenAI (' + (process.env.OPENAI_MODEL || 'gpt-4o-mini') + ')' : 'Demo (local retrieval)'}`);
  console.log(`   Telegram: ${isTelegramConfigured() ? 'configured ✅' : 'not configured ⚠️'}\n`);
});

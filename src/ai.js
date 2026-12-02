// Answer generation: Retrieval (always) → Generation (OpenAI if a key is set, otherwise Demo mode).
import { allChunks } from './db.js';
import { search, isRelevant } from './retrieval.js';

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const NO_ANSWER_TOKEN = '[[NO_ANSWER]]';

export function getAiMode() {
  return process.env.OPENAI_API_KEY ? 'openai' : 'demo';
}

const T = {
  en: {
    greeting:
      "Hello! 👋 I'm the NorthStar virtual assistant. Ask me about **pricing**, **delivery times**, **returns** or **warranty** — I answer using our official knowledge base.",
    thanks: "You're welcome! Is there anything else I can help you with? 😊",
    intro: "Here's what I found in our knowledge base:",
    more: 'Related information:',
    outro: 'Is there anything else I can help you with?',
    notFound:
      "I'm sorry, I couldn't find an answer to that in our knowledge base. 🙏 I don't want to guess — would you like me to connect you with a human agent? Just press **Connect to Human Agent** below.",
  },
  ru: {
    greeting:
      'Здравствуйте! 👋 Я виртуальный ассистент NorthStar. Спросите меня о **ценах**, **сроках доставки**, **возврате** или **гарантии** — я отвечаю на основе официальной базы знаний.',
    thanks: 'Пожалуйста! Могу ли я ещё чем-то помочь? 😊',
    intro: 'Вот что я нашёл в нашей базе знаний:',
    more: 'Связанная информация:',
    outro: 'Могу ли я помочь с чем-то ещё?',
    notFound:
      'К сожалению, я не нашёл ответа на этот вопрос в нашей базе знаний. 🙏 Не хочу гадать — могу соединить вас с живым оператором. Просто нажмите кнопку **«Связаться с оператором»** ниже.',
  },
};

const GREETING_RE = /^\s*(hi|hello|hey|good (morning|afternoon|evening)|привет|здравствуй(те)?|добрый (день|вечер)|доброе утро)[\s!.,?)]*$/i;
const THANKS_RE = /^\s*(thanks?( you)?|thx|ty|спасибо|благодарю)[\s!.,)]*$/i;

/**
 * @param {string} message - user question
 * @param {Array<{role:'user'|'assistant', content:string}>} history - previous turns
 * @param {'en'|'ru'} lang - UI language (affects demo-mode templates)
 */
export async function answer(message, history = [], lang = 'en') {
  const t = T[lang] || T.en;

  if (GREETING_RE.test(message)) return { reply: t.greeting, sources: [], needsHuman: false, mode: 'rule' };
  if (THANKS_RE.test(message)) return { reply: t.thanks, sources: [], needsHuman: false, mode: 'rule' };

  // Use the previous user turn as extra context for short follow-ups ("and for express?").
  const lastUser = [...history].reverse().find((h) => h.role === 'user')?.content || '';
  let hits = search(message, allChunks(), { limit: 4 });
  if (!hits.some(isRelevant) && lastUser && message.split(/\s+/).length <= 5) {
    hits = search(`${lastUser} ${message}`, allChunks(), { limit: 4 });
  }

  const relevant = hits.filter(isRelevant);
  if (!relevant.length) {
    return { reply: t.notFound, sources: [], needsHuman: true, mode: getAiMode(), debug: hits.slice(0, 2) };
  }

  if (getAiMode() === 'openai') {
    try {
      return await answerWithOpenAI(message, history, relevant, lang);
    } catch (err) {
      console.error('[openai] Falling back to demo mode:', err.message);
    }
  }
  return answerDemo(relevant, t);
}

// ---------- Demo mode: extractive, structured answer ----------

function answerDemo(hits, t) {
  const top = hits[0].score;
  // Keep chunks that are close to the best one; max 3.
  const picked = hits.filter((h) => h.score >= top * 0.55).slice(0, 3);

  const parts = [t.intro, ''];
  picked.forEach((h, i) => {
    if (i === 1) parts.push(`**${t.more}**`, '');
    const heading = h.chunk.heading ? `**${h.chunk.heading}**\n` : '';
    parts.push(`${heading}${h.chunk.text}`, `_📄 Source: ${h.chunk.title}_`, '');
  });
  parts.push(t.outro);

  return {
    reply: parts.join('\n'),
    sources: uniqueSources(picked),
    needsHuman: false,
    mode: 'demo',
  };
}

// ---------- OpenAI mode: grounded generation ----------

async function answerWithOpenAI(message, history, hits, lang) {
  const context = hits
    .map(
      (h, i) =>
        `[#${i + 1}] Article: "${h.chunk.title}"${h.chunk.heading ? ` — Section: "${h.chunk.heading}"` : ''}\n${h.chunk.text}`
    )
    .join('\n\n---\n\n');

  const system = `You are a polite, concise customer support agent for "NorthStar Logistics".
Answer STRICTLY and ONLY using the knowledge base excerpts below. Never invent prices, dates, policies or facts.
If the excerpts do not contain the answer, reply with exactly: ${NO_ANSWER_TOKEN}
Rules:
- Reply in the same language as the customer's question (${lang === 'ru' ? 'most likely Russian' : 'most likely English'}).
- Use short paragraphs or bullet points and **bold** key numbers.
- At the end add a line "📄 Source: <article title(s)>" listing the articles you used.

KNOWLEDGE BASE EXCERPTS:
${context}`;

  const messages = [
    { role: 'system', content: system },
    ...history.slice(-6).map((h) => ({ role: h.role, content: String(h.content).slice(0, 2000) })),
    { role: 'user', content: message },
  ];

  const res = await fetch(OPENAI_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.2,
      max_tokens: 600,
      messages,
    }),
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content?.trim() || '';

  if (!text || text.includes(NO_ANSWER_TOKEN)) {
    return { reply: (T[lang] || T.en).notFound, sources: [], needsHuman: true, mode: 'openai' };
  }
  return { reply: text, sources: uniqueSources(hits), needsHuman: false, mode: 'openai' };
}

function uniqueSources(hits) {
  const seen = new Map();
  for (const h of hits) {
    if (!seen.has(h.chunk.document_id)) {
      seen.set(h.chunk.document_id, { id: h.chunk.document_id, title: h.chunk.title, score: h.score });
    }
  }
  return [...seen.values()];
}

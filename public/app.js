// AI Support Agent — frontend (Vanilla JS)

// ---------------- i18n ----------------
const I18N = {
  en: {
    subtitle: 'Customer Support Chatbot with Knowledge Base (RAG)',
    tabChat: '1. Client Chat Widget',
    tabAdmin: '2. Knowledge Base Admin',
    online: 'AI assistant · Online · Replies instantly',
    talkHuman: '👤 Talk to a human',
    placeholder: 'Type your question…',
    disclaimer: 'Answers are generated only from the company knowledge base.',
    howTitle: 'How it works',
    how1: 'The question is normalized (stop-words, stemming, synonyms, RU→EN).',
    how2: 'BM25 retrieval finds the most relevant chunks in SQLite.',
    how3: 'GPT-4o-mini (or Demo mode) writes an answer grounded only in those chunks, with sources.',
    how4: 'No answer? The bot never guesses — it offers a human agent via Telegram.',
    kbTitle: 'Knowledge base',
    statDocs: 'articles',
    statChunks: 'chunks',
    statHandoffs: 'handoffs',
    manageKb: 'Manage knowledge base →',
    tryTitle: '💡 Try asking',
    tryText: '“Do you sell pizza?” — to see how the bot honestly says it doesn\'t know and hands off to a human.',
    adminTitle: 'Knowledge Base',
    adminSub: 'Articles and company rules the AI uses to answer customers. Changes apply instantly.',
    addTitle: '➕ Add article',
    fTitle: 'Title',
    fTitlePh: 'e.g. Business hours & holidays',
    fContent: 'Content',
    fContentPh: "Plain text or Markdown. Use '## Heading' to split into sections.",
    fHint: 'Tip: “## Section” headings create precise, citable chunks.',
    save: 'Save to knowledge base',
    uploadTitle: '📎 Upload files',
    dropText: 'Drop .txt / .md files here or click to browse',
    dropHint: 'Title is taken from the first “# Heading” or the file name',
    docsTitle: '📚 Documents',
    filterPh: 'Filter…',
    welcome:
      "Hi there! 👋 I'm the **NorthStar Logistics** AI assistant.\nAsk me anything about our pricing, delivery times, returns or warranty — I'll answer from our official knowledge base.",
    suggestions: [
      '💰 How much does the Business plan cost?',
      '🚚 How long does delivery take?',
      '↩️ How do I return an item?',
      '🛡️ What does the warranty cover?',
      '🌍 Do you ship internationally?',
      '🍕 Do you sell pizza?',
    ],
    typing: 'AI is typing',
    sources: 'Sources',
    connect: 'Connect to Human Agent',
    hoTitle: 'Connect to a human agent',
    hoSub: 'Your question will be sent to our support team in Telegram. We usually reply within 15 minutes.',
    hoQuestion: 'Your question',
    hoName: 'Name (optional)',
    hoContact: 'Email / phone / Telegram (optional)',
    hoSend: 'Send to support',
    cancel: 'Cancel',
    hoOk: '✅ Your question has been forwarded to a human agent. They will contact you shortly!',
    hoFail: '⚠️ Could not reach the support team right now: ',
    added: 'Article added ✓',
    deleted: 'Article deleted',
    confirmDelete: 'Delete this document from the knowledge base?',
    uploaded: (n) => `${n} file(s) uploaded ✓`,
    badFile: 'Only .txt and .md files are supported',
    empty: 'The knowledge base is empty. Add your first article!',
    chunks: 'chunks',
    view: 'View',
    del: 'Delete',
    close: 'Close',
    src: { seed: 'demo', manual: 'manual', upload: 'file' },
    modeOpenai: '⚡ OpenAI',
    modeDemo: '🧪 Demo mode',
    tgOn: '✈️ Telegram connected',
    tgOff: '✈️ Telegram off',
    error: 'Something went wrong. Please try again.',
  },
  ru: {
    subtitle: 'Чат-бот поддержки с базой знаний (RAG)',
    tabChat: '1. Чат для клиентов',
    tabAdmin: '2. Админка базы знаний',
    online: 'ИИ-ассистент · Онлайн · Отвечает мгновенно',
    talkHuman: '👤 Связаться с человеком',
    placeholder: 'Введите ваш вопрос…',
    disclaimer: 'Ответы формируются только на основе базы знаний компании.',
    howTitle: 'Как это работает',
    how1: 'Вопрос нормализуется (стоп-слова, стемминг, синонимы, RU→EN).',
    how2: 'Поиск BM25 находит самые релевантные фрагменты в SQLite.',
    how3: 'GPT-4o-mini (или демо-режим) формирует ответ строго по найденным фрагментам с указанием источников.',
    how4: 'Нет ответа? Бот не выдумывает — он предлагает связаться с оператором через Telegram.',
    kbTitle: 'База знаний',
    statDocs: 'статей',
    statChunks: 'фрагментов',
    statHandoffs: 'обращений',
    manageKb: 'Управлять базой знаний →',
    tryTitle: '💡 Попробуйте спросить',
    tryText: '«Do you sell pizza?» — чтобы увидеть, как бот честно признаёт, что не знает ответа, и передаёт вопрос человеку.',
    adminTitle: 'База знаний',
    adminSub: 'Статьи и правила компании, на основе которых ИИ отвечает клиентам. Изменения применяются сразу.',
    addTitle: '➕ Добавить статью',
    fTitle: 'Заголовок',
    fTitlePh: 'например, График работы и праздники',
    fContent: 'Текст',
    fContentPh: "Обычный текст или Markdown. Используйте '## Заголовок' для разделов.",
    fHint: 'Совет: заголовки «## Раздел» создают точные фрагменты для цитирования.',
    save: 'Сохранить в базу знаний',
    uploadTitle: '📎 Загрузка файлов',
    dropText: 'Перетащите файлы .txt / .md или нажмите для выбора',
    dropHint: 'Заголовок берётся из первой строки «# Заголовок» или из имени файла',
    docsTitle: '📚 Документы',
    filterPh: 'Фильтр…',
    welcome:
      'Здравствуйте! 👋 Я ИИ-ассистент компании **NorthStar Logistics**.\nСпросите меня о ценах, сроках доставки, возврате или гарантии — я отвечу на основе официальной базы знаний.',
    suggestions: [
      '💰 Сколько стоит тариф Business?',
      '🚚 Какие сроки доставки?',
      '↩️ Как вернуть товар?',
      '🛡️ Что покрывает гарантия?',
      '🌍 Есть ли международная доставка?',
      '🍕 Вы продаёте пиццу?',
    ],
    typing: 'ИИ печатает',
    sources: 'Источники',
    connect: 'Связаться с оператором',
    hoTitle: 'Связаться с живым оператором',
    hoSub: 'Ваш вопрос будет отправлен нашей службе поддержки в Telegram. Обычно мы отвечаем в течение 15 минут.',
    hoQuestion: 'Ваш вопрос',
    hoName: 'Имя (необязательно)',
    hoContact: 'Email / телефон / Telegram (необязательно)',
    hoSend: 'Отправить в поддержку',
    cancel: 'Отмена',
    hoOk: '✅ Ваш вопрос передан живому оператору. С вами скоро свяжутся!',
    hoFail: '⚠️ Не удалось связаться с поддержкой: ',
    added: 'Статья добавлена ✓',
    deleted: 'Статья удалена',
    confirmDelete: 'Удалить этот документ из базы знаний?',
    uploaded: (n) => `Загружено файлов: ${n} ✓`,
    badFile: 'Поддерживаются только файлы .txt и .md',
    empty: 'База знаний пуста. Добавьте первую статью!',
    chunks: 'фрагм.',
    view: 'Открыть',
    del: 'Удалить',
    close: 'Закрыть',
    src: { seed: 'демо', manual: 'вручную', upload: 'файл' },
    modeOpenai: '⚡ OpenAI',
    modeDemo: '🧪 Демо-режим',
    tgOn: '✈️ Telegram подключён',
    tgOff: '✈️ Telegram выкл.',
    error: 'Что-то пошло не так. Попробуйте ещё раз.',
  },
};

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

let lang = store.get('lang', 'en');
const t = (k) => I18N[lang][k] ?? I18N.en[k] ?? k;

// ---------------- helpers ----------------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Minimal, safe Markdown → HTML (bold, italics, bullets, paragraphs). */
function md(text) {
  const inline = (s) =>
    esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|\s)_(.+?)_(?=\s|$)/g, '$1<em class="text-slate-500">$2</em>')
      .replace(/`([^`]+)`/g, '<code class="rounded bg-slate-100 px-1">$1</code>');
  return String(text)
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split('\n');
      if (lines.every((l) => /^\s*[-*•]\s+/.test(l))) {
        return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-*•]\s+/, ''))}</li>`).join('')}</ul>`;
      }
      return `<p>${lines.map(inline).join('<br>')}</p>`;
    })
    .join('');
}

async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `HTTP ${res.status}`), { data });
  return data;
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('opacity-0', 'translate-y-4');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('opacity-0', 'translate-y-4'), 2600);
}

// ---------------- language ----------------
function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
  $$('[data-i18n-placeholder]').forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));
  $$('.lang-btn').forEach((b) => {
    const on = b.dataset.lang === lang;
    b.classList.toggle('bg-indigo-600', on);
    b.classList.toggle('text-white', on);
    b.classList.toggle('text-slate-500', !on);
  });
  renderSuggestions();
  renderMessages();
  renderBadges();
  if (docs.length || $('#docList').children.length) renderDocs();
}

$$('.lang-btn').forEach((b) =>
  b.addEventListener('click', () => {
    lang = b.dataset.lang;
    store.set('lang', lang);
    applyLang();
  })
);

// ---------------- tabs ----------------
function showTab(name) {
  $$('.tab-btn').forEach((b) => b.classList.toggle('tab-active', b.dataset.tab === name));
  $('#tab-chat').classList.toggle('hidden', name !== 'chat');
  $('#tab-admin').classList.toggle('hidden', name !== 'admin');
  store.set('tab', name);
  if (name === 'admin') loadDocs();
  else { loadConfig(); $('#chatInput').focus(); }
}
$$('.tab-btn').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
$$('[data-goto]').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.goto)));

// ---------------- config / badges ----------------
let config = null;
async function loadConfig() {
  try {
    config = await api('/api/config');
    renderBadges();
  } catch {}
}
function renderBadges() {
  if (!config) return;
  const mb = $('#modeBadge');
  mb.textContent = config.aiMode === 'openai' ? `${t('modeOpenai')} · ${config.model}` : t('modeDemo');
  mb.className = `rounded-full px-2.5 py-1 text-xs font-semibold sm:inline-flex ${
    config.aiMode === 'openai' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
  }`;
  const tg = $('#tgBadge');
  tg.textContent = config.telegram ? t('tgOn') : t('tgOff');
  tg.className = `hidden rounded-full px-2.5 py-1 text-xs font-semibold md:inline-flex ${
    config.telegram ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-500'
  }`;
  $('#statDocs').textContent = config.stats.documents;
  $('#statChunks').textContent = config.stats.chunks;
  $('#statHandoffs').textContent = config.stats.handoffs;
}

// ---------------- chat ----------------
// Message: { role: 'user'|'assistant', content, sources?, needsHuman?, question?, system? }
let messages = store.get('chat', []);
let busy = false;

const saveChat = () => store.set('chat', messages.slice(-40));

function bubble(m, i) {
  if (m.role === 'user') {
    return `<div class="msg-in flex justify-end"><div class="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-indigo-600 px-4 py-2.5 text-sm text-white shadow-sm">${esc(m.content)}</div></div>`;
  }
  const sources = (m.sources || [])
    .map((s) => `<span class="inline-flex items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">📄 ${esc(s.title)}</span>`)
    .join(' ');
  const human = m.needsHuman
    ? `<button data-handoff="${i}" class="mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:brightness-110">👤 ${esc(t('connect'))}</button>`
    : '';
  const tone = m.system ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white';
  return `<div class="msg-in flex items-end gap-2">
    <div class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-sm text-white">🤖</div>
    <div class="max-w-[85%]">
      <div class="md rounded-2xl rounded-bl-md border ${tone} px-4 py-3 text-sm leading-relaxed shadow-sm">${md(m.content)}${human}</div>
      ${sources ? `<div class="mt-1.5 flex flex-wrap items-center gap-1 pl-1"><span class="text-[11px] text-slate-400">${esc(t('sources'))}:</span>${sources}</div>` : ''}
    </div>
  </div>`;
}

function renderMessages() {
  const list = [{ role: 'assistant', content: t('welcome') }, ...messages];
  const offset = 1;
  $('#messages').innerHTML =
    list.map((m, i) => bubble(m, i - offset)).join('') +
    (busy
      ? `<div class="flex items-end gap-2"><div class="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-sm text-white">🤖</div>
         <div class="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
         ${esc(t('typing'))} <span class="dot inline-block">●</span><span class="dot inline-block">●</span><span class="dot inline-block">●</span></div></div>`
      : '');
  const box = $('#messages');
  box.scrollTop = box.scrollHeight;
  $('#humanHeaderBtn').classList.toggle('hidden', !messages.some((m) => m.role === 'user'));
}

function renderSuggestions() {
  $('#suggestions').innerHTML = t('suggestions')
    .map((q) => `<button type="button" class="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700">${esc(q)}</button>`)
    .join('');
  $$('#suggestions button').forEach((b) =>
    b.addEventListener('click', () => send(b.textContent.replace(/^\P{L}+/u, '').trim()))
  );
}

async function send(text) {
  text = text.trim();
  if (!text || busy) return;
  const history = messages.filter((m) => !m.system).map(({ role, content }) => ({ role, content })).slice(-10);
  messages.push({ role: 'user', content: text });
  busy = true;
  $('#sendBtn').disabled = true;
  renderMessages();

  try {
    // small natural delay so the typing indicator is visible
    const [res] = await Promise.all([
      api('/api/chat', { method: 'POST', body: { message: text, history, lang } }),
      new Promise((r) => setTimeout(r, 650)),
    ]);
    messages.push({ role: 'assistant', content: res.reply, sources: res.sources, needsHuman: res.needsHuman, question: text });
  } catch {
    messages.push({ role: 'assistant', content: t('error'), needsHuman: true, question: text });
  } finally {
    busy = false;
    $('#sendBtn').disabled = false;
    saveChat();
    renderMessages();
  }
}

$('#chatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('#chatInput');
  send(input.value);
  input.value = '';
  input.style.height = '';
});
$('#chatInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    $('#chatForm').requestSubmit();
  }
});
$('#chatInput').addEventListener('input', (e) => {
  e.target.style.height = 'auto';
  e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
});
$('#clearBtn').addEventListener('click', () => {
  messages = [];
  saveChat();
  renderMessages();
});

$('#messages').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-handoff]');
  if (btn) openHandoff(messages[Number(btn.dataset.handoff)]?.question);
});
$('#humanHeaderBtn').addEventListener('click', () =>
  openHandoff([...messages].reverse().find((m) => m.role === 'user')?.content)
);

// ---------------- modal ----------------
function openModal(html) {
  $('#modalBody').innerHTML = html;
  $('#modal').classList.replace('hidden', 'flex');
}
function closeModal() {
  $('#modal').classList.replace('flex', 'hidden');
}
$('#modal').addEventListener('click', (e) => {
  if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal();
});
document.addEventListener('keydown', (e) => e.key === 'Escape' && closeModal());

function openHandoff(question = '') {
  const input = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100';
  openModal(`
    <form id="hoForm">
      <div class="mb-4 flex items-start gap-3">
        <div class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-xl text-white">👤</div>
        <div><h3 class="text-lg font-bold">${esc(t('hoTitle'))}</h3><p class="text-sm text-slate-500">${esc(t('hoSub'))}</p></div>
      </div>
      <label class="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">${esc(t('hoQuestion'))}</label>
      <textarea name="question" rows="3" required maxlength="2000" class="${input} mb-3">${esc(question)}</textarea>
      <div class="grid gap-3 sm:grid-cols-2">
        <input name="name" maxlength="100" class="${input}" placeholder="${esc(t('hoName'))}" />
        <input name="contact" maxlength="150" class="${input}" placeholder="${esc(t('hoContact'))}" />
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button type="button" data-close class="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">${esc(t('cancel'))}</button>
        <button class="rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:brightness-110">✈️ ${esc(t('hoSend'))}</button>
      </div>
    </form>`);
  const form = $('#hoForm');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button:not([type])');
    btn.disabled = true;
    btn.classList.add('opacity-60');
    const body = Object.fromEntries(new FormData(form));
    body.history = messages.filter((m) => !m.system).map(({ role, content }) => ({ role, content })).slice(-6);
    try {
      await api('/api/handoff', { method: 'POST', body });
      messages.push({ role: 'assistant', content: t('hoOk'), system: true });
    } catch (err) {
      messages.push({ role: 'assistant', content: t('hoFail') + (err.data?.error || err.message), system: true });
    }
    // the handoff was offered — hide the button on previous messages
    messages.forEach((m) => (m.needsHuman = false));
    saveChat();
    closeModal();
    renderMessages();
    loadConfig();
  });
}

// ---------------- admin ----------------
let docs = [];

async function loadDocs() {
  try {
    docs = await api('/api/documents');
  } catch {
    docs = [];
  }
  renderDocs();
}

function renderDocs() {
  const q = $('#docFilter').value.trim().toLowerCase();
  const list = docs.filter((d) => !q || d.title.toLowerCase().includes(q) || d.preview.toLowerCase().includes(q));
  $('#docCount').textContent = docs.length;
  if (!list.length) {
    $('#docList').innerHTML = `<li class="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">${esc(t('empty'))}</li>`;
    return;
  }
  const srcColor = { seed: 'bg-amber-100 text-amber-700', manual: 'bg-indigo-100 text-indigo-700', upload: 'bg-emerald-100 text-emerald-700' };
  $('#docList').innerHTML = list
    .map(
      (d) => `
    <li class="group rounded-2xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:shadow-sm">
      <div class="flex items-start gap-3">
        <div class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-lg">${d.source === 'upload' ? '📎' : '📝'}</div>
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <h4 class="font-semibold">${esc(d.title)}</h4>
            <span class="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${srcColor[d.source] || ''}">${esc(t('src')[d.source] || d.source)}</span>
          </div>
          <p class="mt-1 line-clamp-2 text-sm text-slate-500">${esc(d.preview.replace(/#+\s*/g, '').replace(/\s+/g, ' '))}…</p>
          <div class="mt-2 text-xs text-slate-400">${d.chunk_count} ${esc(t('chunks'))} · ${(d.chars / 1000).toFixed(1)}k chars · ${esc(d.created_at.slice(0, 16))}</div>
        </div>
        <div class="flex shrink-0 flex-col gap-1.5 sm:flex-row">
          <button data-view="${d.id}" class="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">${esc(t('view'))}</button>
          <button data-del="${d.id}" class="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50">🗑 ${esc(t('del'))}</button>
        </div>
      </div>
    </li>`
    )
    .join('');
}

$('#docFilter').addEventListener('input', renderDocs);

$('#docList').addEventListener('click', async (e) => {
  const del = e.target.closest('[data-del]');
  const view = e.target.closest('[data-view]');
  if (del) {
    if (!confirm(t('confirmDelete'))) return;
    await api(`/api/documents/${del.dataset.del}`, { method: 'DELETE' });
    toast(t('deleted'));
    loadDocs();
    loadConfig();
  }
  if (view) {
    const d = await api(`/api/documents/${view.dataset.view}`);
    openModal(`
      <div class="mb-3 flex items-start justify-between gap-3">
        <h3 class="text-lg font-bold">${esc(d.title)}</h3>
        <button data-close class="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100">✕</button>
      </div>
      <pre class="scroll-thin max-h-[65vh] overflow-auto whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-700">${esc(d.content)}</pre>
      <div class="mt-4 text-right"><button data-close class="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">${esc(t('close'))}</button></div>`);
  }
});

$('#docForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api('/api/documents', {
      method: 'POST',
      body: { title: $('#docTitle').value, content: $('#docContent').value, source: 'manual' },
    });
    e.target.reset();
    toast(t('added'));
    loadDocs();
    loadConfig();
  } catch (err) {
    toast('⚠️ ' + err.message);
  }
});

async function uploadFiles(files) {
  let ok = 0;
  for (const file of files) {
    if (!/\.(txt|md|markdown)$/i.test(file.name)) {
      toast(t('badFile'));
      continue;
    }
    const text = await file.text();
    const h1 = text.match(/^\s*#\s+(.+)$/m);
    const title = (h1 ? h1[1] : file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')).trim().slice(0, 200);
    const content = h1 ? text.replace(h1[0], '').trim() : text.trim();
    try {
      await api('/api/documents', { method: 'POST', body: { title, content: content || text, source: 'upload' } });
      ok++;
    } catch (err) {
      toast(`⚠️ ${file.name}: ${err.message}`);
    }
  }
  if (ok) {
    toast(t('uploaded')(ok));
    loadDocs();
    loadConfig();
  }
}

$('#fileInput').addEventListener('change', (e) => {
  uploadFiles([...e.target.files]);
  e.target.value = '';
});
const dz = $('#dropzone');
['dragenter', 'dragover'].forEach((ev) =>
  dz.addEventListener(ev, (e) => {
    e.preventDefault();
    dz.classList.add('border-indigo-500', 'bg-indigo-50');
  })
);
['dragleave', 'drop'].forEach((ev) =>
  dz.addEventListener(ev, (e) => {
    e.preventDefault();
    dz.classList.remove('border-indigo-500', 'bg-indigo-50');
  })
);
dz.addEventListener('drop', (e) => uploadFiles([...e.dataTransfer.files]));

// ---------------- init ----------------
applyLang();
loadConfig();
showTab(store.get('tab', 'chat'));

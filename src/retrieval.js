// Retrieval layer of the RAG pipeline.
// 1) Documents are split into small, self-contained chunks (heading + paragraph).
// 2) A query is normalized (stop-words, light stemming, synonym + RU→EN expansion).
// 3) Chunks are ranked with BM25 plus a heading/title boost.
// No external services required — works fully offline.

// ---------- Chunking ----------

const MAX_CHUNK_CHARS = 700;

/** Split markdown/plain text into chunks: each "## Heading" starts a new chunk. */
export function chunkDocument(content) {
  const lines = String(content).replace(/\r\n?/g, '\n').split('\n');
  const sections = [];
  let current = { heading: null, lines: [] };

  for (const line of lines) {
    const h = line.match(/^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/);
    if (h) {
      if (current.lines.join('').trim()) sections.push(current);
      current = { heading: h[1].trim(), lines: [] };
    } else {
      current.lines.push(line);
    }
  }
  if (current.lines.join('').trim() || current.heading) sections.push(current);

  const chunks = [];
  for (const s of sections) {
    const paragraphs = s.lines
      .join('\n')
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    // Merge paragraphs of a section until the chunk is "big enough".
    let buf = '';
    for (const p of paragraphs) {
      if (buf && buf.length + p.length > MAX_CHUNK_CHARS) {
        chunks.push({ heading: s.heading, text: buf });
        buf = '';
      }
      buf = buf ? `${buf}\n\n${p}` : p;
    }
    if (buf) chunks.push({ heading: s.heading, text: buf });
  }
  return chunks.length ? chunks : [{ heading: null, text: String(content).trim() }];
}

// ---------- Normalization ----------

const STOP_WORDS = new Set(
  `a an the and or but if of to in on at by for with from about as into is are was were be been
   being do does did have has had i you he she it we they me my your our their this that these those
   what which who whom how when where why can could should would will shall may might must not no
   there here any some all just so than then too very also get got please hi hello hey thanks thank
   us its am let know tell want need like much many take does dont don can't way info information question
   и в во не что он на я с со как а то все она так его но да ты к у же вы за бы по только ее мне
   было вот от меня еще нет о из ему теперь когда даже ну вдруг ли если уже или ни быть был него до
   вас нибудь опять уж вам ведь там потом себя ничего ей может они тут где есть надо ней для мы тебя
   их чем была сам чтоб без будто чего раз тоже себе под будет ж тогда кто этот того потому этого
   какой совсем ним здесь этом один почти мой тем чтобы нее сейчас были куда зачем всех никогда
   можно при наконец два об другой хоть после над больше тот через эти нас про всего них какая много
   разве три эту моя впрочем хорошо свою этой перед иногда лучше чуть том нельзя такой им более всегда
   конечно всю между какие каких каков какое какую как подскажите скажите пожалуйста здравствуйте привет мой ваш ваши вашей у`.split(/\s+/)
);

/** Very light English stemmer (good enough for keyword retrieval). */
function stemEn(w) {
  if (w.length <= 3) return w;
  return w
    .replace(/(ies)$/, 'y')
    .replace(/(sses)$/, 'ss')
    .replace(/([^s])s$/, '$1')
    .replace(/(ing|ed|ly|ment)$/, (m, _g, i) => (i > 3 ? '' : m))
    .replace(/(ation)$/, 'ate')
    .replace(/e$/, '');
}

/** Light Russian stemmer: strips the most common inflection endings. */
function stemRu(w) {
  if (w.length <= 4) return w;
  return w.replace(
    /(ями|ами|иями|ого|его|ому|ему|ыми|ими|ией|ия|ие|ий|ей|ой|ый|ая|яя|ое|ее|ую|юю|ом|ем|ах|ях|ов|ев|ам|ям|ы|и|а|я|о|е|у|ю|ь)$/,
    ''
  );
}

// Russian → English concept mapping (so RU questions can hit an English KB in Demo mode).
// Keys are word prefixes.
const RU_TO_EN = {
  цен: ['price', 'pricing', 'cost'],
  стоим: ['price', 'cost'],
  стои: ['price', 'cost'],
  сколько: ['price', 'cost', 'how', 'long'],
  тариф: ['plan', 'pricing', 'subscription'],
  план: ['plan', 'subscription'],
  подписк: ['subscription', 'plan'],
  скидк: ['discount', 'annual'],
  годов: ['annual', 'annually'],
  пробн: ['trial', 'free'],
  бесплат: ['free'],
  оплат: ['payment', 'pay'],
  плат: ['payment', 'pay'],
  карт: ['card', 'visa', 'mastercard'],
  счет: ['invoice'],
  отмен: ['cancel', 'cancellation'],
  достав: ['delivery', 'shipping', 'deliver'],
  отправ: ['shipping', 'dispatch', 'shipment'],
  посылк: ['parcel', 'shipment'],
  заказ: ['order'],
  срок: ['time', 'days', 'long'],
  дн: ['days'],
  долго: ['long', 'time', 'days'],
  быстр: ['express', 'fast'],
  срочн: ['express'],
  экспресс: ['express'],
  международ: ['international', 'country'],
  стран: ['country', 'international'],
  границ: ['international'],
  тамож: ['customs', 'duties'],
  налог: ['taxes', 'vat'],
  отслеж: ['tracking', 'track'],
  трек: ['tracking', 'track'],
  задерж: ['delay', 'delays'],
  потер: ['lost'],
  возврат: ['return', 'returns', 'refund'],
  вернуть: ['return', 'refund'],
  верн: ['return', 'refund'],
  деньг: ['refund', 'money'],
  компенс: ['refund'],
  гарант: ['warranty'],
  покрыва: ['cover', 'warranty'],
  продае: ['sell'],
  прода: ['sell'],
  брак: ['defective', 'defect', 'warranty'],
  слома: ['defect', 'warranty', 'repair'],
  ремонт: ['repair', 'warranty'],
  замен: ['replace', 'replacement'],
  поддерж: ['support'],
  интеграц: ['integration', 'shopify', 'woocommerce'],
  api: ['api'],
  выходн: ['weekend', 'holiday'],
  график: ['hours', 'business'],
  работ: ['hours', 'operate'],
  склад: ['warehouse'],
  менеджер: ['manager', 'account'],
  товар: ['item', 'goods'],
  вещ: ['item'],
  устройств: ['device', 'hardware'],
  сканер: ['scanner', 'barcode'],
  принтер: ['printer', 'label'],
  пользоват: ['user', 'seat'],
};

// English synonym expansion (canonical concepts).
const EN_SYNONYMS = {
  cost: ['price', 'pricing'],
  price: ['pricing', 'cost'],
  expensive: ['price', 'cost'],
  cheap: ['price', 'starter'],
  fee: ['price', 'cost'],
  tariff: ['plan', 'pricing'],
  refund: ['return', 'refund'],
  money: ['refund'],
  back: ['refund', 'return'],
  ship: ['shipping', 'delivery'],
  shipping: ['delivery'],
  deliver: ['delivery', 'shipping'],
  arrive: ['delivery', 'days'],
  fast: ['express'],
  quick: ['express'],
  urgent: ['express'],
  abroad: ['international'],
  overseas: ['international'],
  broken: ['defective', 'warranty', 'repair'],
  damaged: ['warranty', 'defective'],
  guarantee: ['warranty'],
  track: ['tracking'],
  where: ['tracking'],
  long: ['days', 'time'],
  pay: ['payment'],
  unsubscribe: ['cancel'],
  weekend: ['weekends'],
};

const CYRILLIC = /[а-яё]/i;

/**
 * Tokenize a query into concept groups: each meaningful word becomes a set of
 * terms (its stem + synonyms / RU→EN translations).
 */
export function queryGroups(text) {
  const raw = String(text).toLowerCase().replace(/ё/g, 'е').match(/[\p{L}\p{N}]+/gu) || [];
  const groups = [];
  for (const w of raw) {
    if (STOP_WORDS.has(w) || (w.length < 2 && !/\d/.test(w))) continue;
    const terms = new Set();
    if (CYRILLIC.test(w)) {
      terms.add(stemRu(w));
      for (const [prefix, ens] of Object.entries(RU_TO_EN)) {
        if (w.startsWith(prefix)) ens.forEach((e) => terms.add(stemEn(e)));
      }
    } else {
      terms.add(stemEn(w));
      (EN_SYNONYMS[w] || []).forEach((e) => terms.add(stemEn(e)));
    }
    groups.push([...terms]);
  }
  return groups;
}

/** Tokenize document text into normalized terms. */
export function tokenize(text) {
  const raw = String(text).toLowerCase().replace(/ё/g, 'е').match(/[\p{L}\p{N}]+/gu) || [];
  const out = [];
  for (const w of raw) {
    if (STOP_WORDS.has(w) || (w.length < 2 && !/\d/.test(w))) continue;
    out.push(CYRILLIC.test(w) ? stemRu(w) : stemEn(w));
  }
  return out;
}

// ---------- BM25 ranking ----------

const K1 = 1.4;
const B = 0.75;

/**
 * Rank chunks for a query.
 * Every result carries `score` (BM25 + heading boost) and `coverage` (0..1):
 * the IDF-weighted share of the question's concepts found in the chunk.
 * Coverage protects against false positives like "Do you sell pizza?".
 */
export function search(query, chunks, { limit = 4 } = {}) {
  const groups = queryGroups(query);
  const qTerms = [...new Set(groups.flat())];
  if (!qTerms.length || !chunks.length) return [];

  const docs = chunks.map((c) => {
    const body = tokenize(c.text);
    const tf = new Map();
    for (const t of body) tf.set(t, (tf.get(t) || 0) + 1);
    return { c, len: body.length, tf, heading: new Set(tokenize(c.heading || '')), title: new Set(tokenize(c.title)) };
  });

  const N = docs.length;
  const avgLen = docs.reduce((s, d) => s + d.len, 0) / N || 1;
  const idf = new Map();
  for (const t of qTerms) {
    const n = docs.filter((d) => d.tf.has(t) || d.heading.has(t) || d.title.has(t)).length;
    idf.set(t, Math.log(1 + (N - n + 0.5) / (n + 0.5)));
  }
  const maxIdf = Math.log(1 + (N + 0.5) / 0.5) - 1e-9; // IDF of a term absent from the KB
  const has = (d, t) => d.tf.has(t) || d.heading.has(t) || d.title.has(t);

  const results = docs.map((d) => {
    let score = 0;
    for (const t of qTerms) {
      const w = idf.get(t);
      const f = d.tf.get(t) || 0;
      if (f) score += w * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.len) / avgLen)));
      if (d.heading.has(t)) score += w * 1.2; // section heading boost
      if (d.title.has(t)) score += w * 0.35; // article title boost
    }
    let total = 0;
    let hit = 0;
    for (const g of groups) {
      // Weight = IDF of the group's terms that exist in the KB (unknown words like
      // "pizza" get the maximum weight, so missing them lowers coverage a lot).
      const known = g.filter((t) => idf.get(t) < maxIdf);
      const weight = Math.max(...(known.length ? known : g).map((t) => idf.get(t)));
      total += weight;
      if (g.some((t) => has(d, t))) hit += weight;
    }
    const coverage = total ? hit / total : 0;
    score *= 0.5 + coverage;
    return { chunk: d.c, score: Number(score.toFixed(3)), coverage: Number(coverage.toFixed(2)) };
  });

  return results
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** A chunk is relevant when it scores high enough AND covers enough of the question. */
export const RELEVANCE_THRESHOLD = 2.2;
export const MIN_COVERAGE = 0.5;
export const isRelevant = (r) => r.score >= RELEVANCE_THRESHOLD && r.coverage >= MIN_COVERAGE;

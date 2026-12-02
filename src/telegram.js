// Human handoff: forwards an unanswered customer question to a support Telegram chat.

export function isTelegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

/**
 * @returns {Promise<{ok:boolean, error?:string}>}
 */
export async function sendHandoff({ question, name, contact, history = [] }) {
  if (!isTelegramConfigured()) {
    return { ok: false, error: 'Telegram is not configured (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID)' };
  }

  const transcript = history
    .slice(-6)
    .map((h) => `${h.role === 'user' ? '👤' : '🤖'} ${esc(String(h.content).replace(/\s+/g, ' ').slice(0, 300))}`)
    .join('\n');

  const text = [
    '🆘 <b>Human agent requested</b> — AI Support Agent',
    '',
    `❓ <b>Question:</b> ${esc(question)}`,
    name ? `👤 <b>Name:</b> ${esc(name)}` : null,
    contact ? `📞 <b>Contact:</b> ${esc(contact)}` : null,
    transcript ? `\n💬 <b>Recent conversation:</b>\n${transcript}` : null,
    '',
    `🕒 ${new Date().toLocaleString('en-GB')}`,
  ]
    .filter((l) => l !== null)
    .join('\n')
    .slice(0, 4000);

  try {
    const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: process.env.TELEGRAM_CHAT_ID,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const data = await res.json();
    if (!data.ok) return { ok: false, error: data.description || `HTTP ${res.status}` };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

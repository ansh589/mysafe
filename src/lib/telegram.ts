/**
 * Telegram Bot API — auto-send SOS to a group or list of chats.
 * Create a bot via @BotFather, add trusted contacts to a group, get the group chat ID.
 * Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in .env.local (group ID, or comma-separated chat IDs).
 * Everyone in the group gets the message automatically — no tap needed.
 */
const API_BASE = "https://api.telegram.org/bot";

/** Send a message to a single chat (e.g. volunteer Telegram). */
export async function sendTelegramToChat(chatId: string, message: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return false;
  try {
    const res = await fetch(`${API_BASE}${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message, disable_web_page_preview: false }),
    });
    return res.ok && (await res.json()).ok;
  } catch {
    return false;
  }
}

export async function sendTelegramSos(message: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatIds) return false;
  const ids = chatIds.split(",").map((s) => s.trim()).filter(Boolean);
  if (ids.length === 0) return false;
  let ok = true;
  for (const chatId of ids) {
    try {
      const res = await fetch(`${API_BASE}${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: message, disable_web_page_preview: false }),
      });
      if (!res.ok) ok = false;
    } catch {
      ok = false;
    }
  }
  return ok;
}

export async function sendTelegramDocument(documentUrl: string, caption: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatIds) return false;
  const ids = chatIds.split(",").map((s) => s.trim()).filter(Boolean);
  if (ids.length === 0) return false;
  let ok = true;
  for (const chatId of ids) {
    try {
      const res = await fetch(`${API_BASE}${token}/sendDocument`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, document: documentUrl, caption }),
      });
      if (!res.ok) ok = false;
    } catch {
      ok = false;
    }
  }
  return ok;
}

import { NextResponse } from "next/server";

const API_BASE = "https://api.telegram.org/bot";

/**
 * GET /api/telegram/test
 * - ?get_updates=1 — fetch getUpdates and return chat IDs (message the bot first, then call this).
 * - If only TELEGRAM_BOT_TOKEN is set: verifies token with getMe, returns bot username.
 * - If TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set: sends a test message to that chat.
 */
export async function GET(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  const url = new URL(request.url);
  const wantUpdates = url.searchParams.get("get_updates") === "1";

  if (!token) {
    return NextResponse.json(
      { ok: false, error: "TELEGRAM_BOT_TOKEN not set in .env.local" },
      { status: 400 }
    );
  }

  try {
    const meRes = await fetch(`${API_BASE}${token}/getMe`);
    const meData = await meRes.json();
    if (!meData.ok) {
      return NextResponse.json(
        { ok: false, error: "Invalid token", details: meData.description },
        { status: 400 }
      );
    }

    const botUsername = meData.result?.username;

    if (wantUpdates) {
      const upRes = await fetch(`${API_BASE}${token}/getUpdates`);
      const upData = await upRes.json();
      const chats: { chat_id: number; type: string; title?: string }[] = [];
      if (upData.ok && Array.isArray(upData.result)) {
        const seen = new Set<number>();
        for (const u of upData.result) {
          const c = u.message?.chat || u.edited_message?.chat;
          if (c?.id && !seen.has(c.id)) {
            seen.add(c.id);
            chats.push({
              chat_id: c.id,
              type: c.type || "unknown",
              title: c.title || c.username || c.first_name,
            });
          }
        }
      }
      return NextResponse.json({
        ok: true,
        message: chats.length
          ? "Copy one of the chat_id values below into .env.local as TELEGRAM_CHAT_ID"
          : "No updates. In Telegram, open @"
            + botUsername
            + ", send /start or any message, then call this URL again.",
        chat_ids: chats,
        env_line: chats.length
          ? `TELEGRAM_CHAT_ID=${chats[0].chat_id}`
          : null,
      });
    }

    if (!chatId) {
      return NextResponse.json({
        ok: true,
        message: "Token is valid. Bot: @" + botUsername,
        nextStep:
          "Add TELEGRAM_CHAT_ID to .env.local (message the bot or add it to a group, then open https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates to see chat.id). Then call this URL again to send a test message.",
      });
    }

    // Call sendMessage directly so we can return Telegram's error if it fails
    const sendRes = await fetch(`${API_BASE}${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: "SafeCircle test — Telegram is connected.",
        disable_web_page_preview: false,
      }),
    });
    const sendData = await sendRes.json();

    if (!sendData.ok) {
      const msg = sendData.description || "Unknown Telegram error";
      const isChatNotFound =
        msg.includes("chat not found") || msg.includes("Chat not found");
      return NextResponse.json(
        {
          ok: false,
          error: "Failed to send test message.",
          telegram_error: msg,
          telegram_response: sendData,
          hint: isChatNotFound
            ? "1) In Telegram, open @safegietbot and send /start. 2) Open the link below to get your chat_id. 3) Put that number in .env.local as TELEGRAM_CHAT_ID and restart the server."
            : msg.includes("blocked") || msg.includes("Blocked")
              ? "User has blocked the bot. Unblock @safegietbot and try again."
              : "Check TELEGRAM_CHAT_ID and that the bot was messaged (or added to the group).",
          get_chat_id_url: isChatNotFound
            ? `${url.origin}${url.pathname}?get_updates=1`
            : undefined,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Test message sent to chat " + chatId,
      bot: "@" + botUsername,
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: String(e) },
      { status: 500 }
    );
  }
}

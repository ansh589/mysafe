/**
 * CallMeBot Free WhatsApp API – sends a WhatsApp message to YOUR phone (the number you registered).
 * Setup: https://www.callmebot.com/blog/free-api-whatsapp-messages/
 * 1. Add the bot to WhatsApp and send "I allow callmebot to send me messages"
 * 2. Bot replies with your API key
 * 3. Set CALLMEBOT_API_KEY and CALLMEBOT_PHONE (your number with country code, e.g. 919876543210) in .env.local
 */
const API_URL = "https://api.callmebot.com/whatsapp.php";

export async function sendWhatsAppToSelf(message: string): Promise<boolean> {
  const apikey = process.env.CALLMEBOT_API_KEY;
  const phone = process.env.CALLMEBOT_PHONE;
  if (!apikey || !phone) return false;
  const phoneClean = phone.replace(/\D/g, "");
  if (phoneClean.length < 10) return false;
  try {
    const url = `${API_URL}?phone=${encodeURIComponent(phoneClean)}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(apikey)}`;
    const res = await fetch(url, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

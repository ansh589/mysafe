import nodemailer from "nodemailer";

/**
 * Send email via Gmail (free). Set GMAIL_USER and GMAIL_APP_PASSWORD in .env.local.
 * If not set, no email is sent.
 */
const getTransporter = () => {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
};

export async function sendEmergencyEmail(to: string, locationUrl: string): Promise<boolean> {
  const transport = getTransporter();
  if (!transport) return false;
  try {
    await transport.sendMail({
      from: process.env.GMAIL_USER,
      to,
      subject: "Emergency – SafeCircle Alert",
      text: `This is an emergency alert from SafeCircle.\n\nLocation: ${locationUrl}\n\nPlease check on them if you can.`,
      html: `<p>This is an emergency alert from SafeCircle.</p><p><strong>Location:</strong> <a href="${locationUrl}">${locationUrl}</a></p><p>Please check on them if you can.</p>`,
    });
    return true;
  } catch {
    return false;
  }
}

export async function sendEvidenceEmail(to: string, evidenceUrl: string, label: string): Promise<boolean> {
  const transport = getTransporter();
  if (!transport) return false;
  try {
    await transport.sendMail({
      from: process.env.GMAIL_USER,
      to,
      subject: `SafeCircle – ${label}`,
      text: `${label} from SafeCircle emergency.\n\nOpen: ${evidenceUrl}`,
      html: `<p>${label} from SafeCircle emergency.</p><p><a href="${evidenceUrl}">Open recording</a></p>`,
    });
    return true;
  } catch {
    return false;
  }
}

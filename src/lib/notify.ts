/**
 * Lead notification.
 *
 * Inquiries and feedback are persisted to Firestore / Neon, but a stored row
 * nobody opens is a lost lead. This sends a plain transactional email through
 * Resend's HTTP API (no SDK dependency) whenever a submission arrives.
 *
 * Configuration:
 *   RESEND_API_KEY      — enables delivery. Without it the helper logs a
 *                         warning and returns { delivered: false } so the form
 *                         still succeeds and nothing is lost server-side.
 *   LEAD_NOTIFY_EMAIL   — inbox that receives the lead (default hello@hatake.it)
 *   LEAD_FROM_EMAIL     — verified sender (default hello@hatake.it)
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export interface LeadNotification {
  subject: string;
  /** Ordered label/value rows rendered into the email body. */
  fields: { label: string; value: string }[];
  replyTo?: string;
}

export interface NotifyResult {
  delivered: boolean;
  reason?: string;
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\n/g, "<br />");
}

export async function notifyLead(input: LeadNotification): Promise<NotifyResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_NOTIFY_EMAIL || "hello@hatake.it";
  const from = process.env.LEAD_FROM_EMAIL || "Hatake IT <hello@hatake.it>";

  if (!apiKey) {
    console.warn(
      "[notify] RESEND_API_KEY is not set — lead was stored but no email was sent."
    );
    return { delivered: false, reason: "email-not-configured" };
  }

  const rows = input.fields
    .map(
      (field) =>
        `<tr><td style="padding:8px 12px;color:#5b6b82;font-size:12px;text-transform:uppercase;letter-spacing:.06em;white-space:nowrap;vertical-align:top">${escapeHtml(
          field.label
        )}</td><td style="padding:8px 12px;color:#0b192c;font-size:14px">${escapeHtml(
          field.value || "—"
        )}</td></tr>`
    )
    .join("");

  const html = `<!doctype html><html><body style="margin:0;background:#f4f7fb;padding:24px;font-family:ui-sans-serif,system-ui,Arial,sans-serif">
  <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #dbe4ef;border-radius:14px;overflow:hidden">
    <div style="background:#050b14;padding:18px 20px">
      <p style="margin:0;color:#7dd3fc;font-size:11px;letter-spacing:.18em;text-transform:uppercase">Hatake IT — Nordic Technology</p>
      <h1 style="margin:6px 0 0;color:#ffffff;font-size:19px">${escapeHtml(
        input.subject
      )}</h1>
    </div>
    <table style="width:100%;border-collapse:collapse">${rows}</table>
    <p style="margin:0;padding:14px 16px;border-top:1px solid #dbe4ef;color:#7a8899;font-size:11px">
      Received ${new Date().toISOString()} · reply directly to this email to answer the sender.
    </p>
  </div></body></html>`;

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: input.subject,
        html,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[notify] Resend rejected the message:", response.status, detail);
      return { delivered: false, reason: `resend-${response.status}` };
    }

    return { delivered: true };
  } catch (error) {
    console.error("[notify] Lead email failed:", error);
    return { delivered: false, reason: "network" };
  }
}

import "server-only";

import { ALLERGEN_STATEMENT, COTTAGE_FOOD_DISCLOSURE } from "@/lib/catalog";
import { formatCents } from "@/lib/utils";
import type { Order } from "@/lib/server/orders";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export async function sendOrderConfirmation(
  order: Order,
  kind: "reserved" | "paid",
): Promise<{ sent: boolean; reason: string }> {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "Irma's Pizzelles <orders@irmaspizzelles.com>";
  const headline = kind === "paid" ? "Your batch is paid" : "Your batch is reserved";
  const intro =
    kind === "paid"
      ? "Stripe confirmed the payment. We will write when this iron is scheduled."
      : "No card was charged. Payments are not configured on this server, so this is a reservation only.";

  const lines = order.items
    .map(
      (item) =>
        `<li>${escapeHtml(item.name)} × ${item.quantity} — ${formatCents(item.lineCents)}</li>`,
    )
    .join("");

  const html = `
    <div style="font-family: Georgia, 'Times New Roman', serif; color: #1b1410; background: #f4efe6; padding: 32px;">
      <p style="letter-spacing: 0.18em; text-transform: uppercase; font-size: 12px;">Irma's Pizzelles</p>
      <h1 style="font-weight: 500; font-size: 32px; margin: 8px 0 12px;">${headline}</h1>
      <p style="font-family: Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.5;">${intro}</p>
      <p style="font-family: Helvetica, Arial, sans-serif; font-size: 15px;">Order <strong>${escapeHtml(order.orderNumber)}</strong> · ${escapeHtml(order.batchLabel)}</p>
      <ul style="font-family: Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.5;">${lines}</ul>
      <p style="font-family: Helvetica, Arial, sans-serif; font-size: 15px;">Total ${formatCents(order.totalCents)}. Sales tax collected: $0.00.</p>
      <p style="font-family: Helvetica, Arial, sans-serif; font-size: 10.5pt; line-height: 1.45;">${escapeHtml(COTTAGE_FOOD_DISCLOSURE)}</p>
      <p style="font-family: Helvetica, Arial, sans-serif; font-size: 14px;"><strong>${escapeHtml(ALLERGEN_STATEMENT)}</strong></p>
    </div>
  `;

  if (!key) {
    console.info(`[mail] no-op order confirmation for ${order.orderNumber} (${kind}). Set RESEND_API_KEY to send.`);
    return { sent: false, reason: "RESEND_API_KEY is not set. Email was not sent." };
  }

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(key);
    const result = await resend.emails.send({
      from,
      to: order.email,
      subject: `${headline} · ${order.orderNumber}`,
      html,
    });
    if (result.error) {
      console.error("[mail] Resend refused the confirmation", result.error);
      return { sent: false, reason: result.error.message };
    }
    return { sent: true, reason: "sent" };
  } catch (error) {
    console.error("[mail] confirmation failed", error);
    return { sent: false, reason: error instanceof Error ? error.message : "Email failed." };
  }
}

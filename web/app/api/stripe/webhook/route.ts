import { handleStripeEvent } from "@/lib/server/commerce";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing Stripe signature." }, { status: 400 });
  const payload = await request.text();
  try {
    const result = await handleStripeEvent(payload, signature);
    return Response.json(result.body, { status: result.status });
  } catch (error) {
    console.error("Stripe webhook handler failed", error);
    return Response.json({ error: "Webhook handler failed." }, { status: 500 });
  }
}

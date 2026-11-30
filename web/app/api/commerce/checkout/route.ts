import { placeOrder } from "@/lib/server/commerce";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the checkout as JSON." }, { status: 400 });
  }
  const origin = new URL(request.url).origin;
  try {
    const result = await placeOrder(body, origin);
    if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
    return Response.json(
      {
        orderNumber: result.order.orderNumber,
        orderId: result.order.id,
        totalCents: result.order.totalCents,
        paymentsConfigured: result.paymentsConfigured,
        message: result.message,
        checkoutUrl: result.checkoutUrl,
        email: result.email,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Checkout failed", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Checkout failed." },
      { status: 500 },
    );
  }
}

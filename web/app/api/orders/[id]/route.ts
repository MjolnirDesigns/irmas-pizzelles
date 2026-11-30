import { publicOrder } from "@/lib/server/commerce";
import { getOrderByNumber } from "@/lib/server/orders";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const order = getOrderByNumber(id);
  if (!order) return Response.json({ error: "Order not found." }, { status: 404 });
  return Response.json(publicOrder(order));
}

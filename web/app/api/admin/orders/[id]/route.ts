import { adminUpdateSchema } from "@/lib/checkout";
import { isAdminRequest } from "@/lib/server/commerce";
import { updateOrder } from "@/lib/server/orders";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isAdminRequest(request)) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the update as JSON." }, { status: 400 });
  }
  const parsed = adminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message || "Invalid update." }, { status: 400 });
  }
  const updated = updateOrder(id, parsed.data);
  if (!updated) return Response.json({ error: "Order not found" }, { status: 404 });
  return Response.json(updated);
}

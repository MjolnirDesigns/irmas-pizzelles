import { isAdminRequest } from "@/lib/server/commerce";
import { listOrders } from "@/lib/server/orders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) {
    return Response.json(
      {
        error: "Authentication required",
        message: process.env.ADMIN_TOKEN
          ? "Send the admin token in the x-admin-token header."
          : "Set ADMIN_TOKEN. The order desk is closed until then.",
      },
      { status: 401 },
    );
  }
  return Response.json({
    orders: listOrders(),
    store: process.env.VERCEL ? "memory" : "memory+file",
  });
}

import { catalogPayload } from "@/lib/server/commerce";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(catalogPayload());
}

import { saveSurvey } from "@/lib/server/commerce";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the note as JSON." }, { status: 400 });
  }
  const result = saveSurvey(body);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
  return Response.json({ ok: true, customerId: result.customerId }, { status: 201 });
}

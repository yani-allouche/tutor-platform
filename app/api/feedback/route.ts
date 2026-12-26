import { responses } from "@/lib/feedback";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== request.headers.get("host"))) {
    return new Response(null, { status: 403 });
  }
  if (request.headers.get("content-type") !== "application/json" || Number(request.headers.get("content-length")) > 256) {
    return new Response(null, { status: 400 });
  }
  const input = await request.json().catch(() => null);
  if (typeof input?.choice !== "string" || !Object.hasOwn(responses, input.choice) ||
      !["demo", "guest", "workspace"].includes(input.source)) {
    return new Response(null, { status: 400 });
  }
  // Pilot tally only. Never log the body, lesson URLs or free text.
  console.info("tutor_feedback", { source: input.source, choice: input.choice });
  return new Response(null, { status: 204 });
}

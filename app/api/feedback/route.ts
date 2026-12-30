import { createClient } from "@supabase/supabase-js";
import { isFeedbackAnswer } from "@/lib/feedback";
import { getSupabaseUrl } from "@/lib/supabase/env";

const limit = 256;

async function readAnswer(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(limit);
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (length + value.byteLength > limit) {
      await reader.cancel();
      return null;
    }
    bytes.set(value, length);
    length += value.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes.subarray(0, length)));
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== request.headers.get("host"))) {
    return new Response(null, { status: 403 });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json" ||
      Number(request.headers.get("content-length")) > limit) {
    return new Response(null, { status: 400 });
  }
  const input = await readAnswer(request).catch(() => null);
  if (!isFeedbackAnswer(input)) return new Response(null, { status: 400 });

  const url = getSupabaseUrl();
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return new Response(null, { status: 503 });
  try {
    // Use a server client without request cookies. No SELECT permission is needed.
    const db = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    const { error, status } = await db.from("lesson_feedback")
      .insert({ source: input.source, choice: input.choice })
      .abortSignal(AbortSignal.timeout(8000));
    if (error || status !== 201) return new Response(null, { status: 503 });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}

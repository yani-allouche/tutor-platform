import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { digest, guestSession, secret, sharingClient } from "@/lib/sharing";

export async function POST(request: Request) {
  const denied = () => new Response(null, { status: 403 });
  if (request.headers.get("content-type") !== "application/json" ||
      Number(request.headers.get("content-length")) > 256) return denied();
  const body = await request.json().catch(() => null);
  if (typeof body?.token !== "string" || !/^[a-f0-9]{64}$/.test(body.token)) return denied();
  const admin = sharingClient();
  if (!admin) return denied();
  const session = secret();
  // Only the first redemption may establish a session, even with concurrent requests.
  const { data } = await admin.from("lesson_invitations")
    .update({ session_hash: digest(session) })
    .eq("token_hash", digest(body.token)).is("session_hash", null)
    .gt("expires_at", new Date().toISOString()).select("id,expires_at").maybeSingle();
  if (!data) {
    // A used link may only resume its own session on the browser that redeemed it.
    const { data: existing } = await admin.from("lesson_invitations")
      .select("id,session_hash").eq("token_hash", digest(body.token))
      .gt("expires_at", new Date().toISOString()).maybeSingle();
    if (!existing) return denied();
    const current = (await cookies()).get(`${guestSession}_${existing.id}`)?.value;
    if (!current || digest(current) !== existing.session_hash) return denied();
    return NextResponse.json({ id: existing.id });
  }
  const response = NextResponse.json({ id: data.id });
  response.cookies.set(`${guestSession}_${data.id}`, session, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
    path: "/shared", expires: new Date(data.expires_at)
  });
  return response;
}

import { getOptionalUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { digest, secret, sharingClient } from "@/lib/sharing";

type Context = { params: Promise<{ id: string }> };

function failure(error: string, status = 400) {
  return Response.json({ error }, { status });
}

async function invitations(request: Request, { params }: Context) {
  const { id } = await params;
  const user = await getOptionalUser();
  if (!user) return failure("Sign in to share a lesson.", 401);
  const supabase = await createClient();
  const { data: lesson } = await supabase.from("lessons").select("id")
    .eq("id", id).eq("tutor_id", user.id).is("deleted_at", null).maybeSingle();
  if (!lesson) return failure("Lesson unavailable.", 404);

  const admin = sharingClient();
  const unavailable = () => failure("Lesson sharing is not configured yet.", 503);
  if (!admin) return unavailable();
  const grants = () => admin.from("lesson_invitations");
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.LESSONPIP_FROM_EMAIL?.trim();
  const origin = process.env.LESSONPIP_URL?.trim();
  const canSend = Boolean(key && from && origin && URL.canParse(origin) && new URL(origin).protocol === "https:");
  if (request.method === "GET") {
    const { data, error } = await grants().select("id,email,expires_at")
      .eq("lesson_id", id).eq("tutor_id", user.id).gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false });
    if (error) return unavailable();
    return Response.json({ invitations: data, canSend }, { headers: { "Cache-Control": "no-store" } });
  }
  if (!request.headers.get("content-type")?.startsWith("application/json") ||
      Number(request.headers.get("content-length")) > 1024) return failure("Invalid request.");
  const body = await request.json().catch(() => null);
  if (request.method === "DELETE") {
    if (typeof body?.id !== "string") return failure("Invalid invitation.");
    const { error } = await grants().delete().eq("lesson_id", id).eq("tutor_id", user.id)
      .eq("id", body.id).select("id").single();
    if (error) return failure("Could not revoke access.", 409);
    return Response.json({ revoked: true });
  }

  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    return failure("Enter one valid email address.");
  }
  if (!canSend) return Response.json({ canSend: false, error: "Email invitations are unavailable." }, { status: 503 });

  const { count, error: countError } = await grants().select("id", { count: "exact", head: true })
    .eq("tutor_id", user.id).gt("created_at", new Date(Date.now() - 3600000).toISOString());
  if (countError) return unavailable();
  if ((count ?? 0) >= 10) return failure("Invitation limit reached. Try again in an hour.", 429);

  const token = secret();
  const { data, error } = await grants().insert({
    lesson_id: id, tutor_id: user.id, email, token_hash: digest(token)
  }).select("id,email,expires_at").single();
  if (error) return unavailable();
  const link = new URL("/shared/invite", origin);
  link.hash = token;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from, to: [email], subject: "Your tutor shared a LessonPip lesson",
      text: `Open your lesson in read only mode:\n\n${link}\n\nUse this personal link in the same browser to return for seven days. Do not forward it. On a shared device, sign out when done. You will need a new invitation after signing out. If you did not expect this invitation, ignore this email.`
    }),
    signal: AbortSignal.timeout(10000)
  }).catch(() => null);
  if (!response?.ok) {
    await grants().delete().eq("id", data.id);
    return failure("Could not send this invitation. Try again later.", 502);
  }
  return Response.json({ invitation: data });
}

export { invitations as GET, invitations as POST, invitations as DELETE };

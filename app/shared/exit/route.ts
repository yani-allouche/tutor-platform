import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { digest, guestSession, sharingClient } from "@/lib/sharing";

export async function POST() {
  const response = new NextResponse(null, { status: 303, headers: { Location: "/" } });
  const hashes: string[] = [];
  for (const { name, value } of (await cookies()).getAll()) {
    if (name.startsWith(`${guestSession}_`)) {
      hashes.push(digest(value));
      response.cookies.set(name, "", { path: "/shared", maxAge: 0 });
    }
  }
  if (hashes.length) {
    await sharingClient()?.from("lesson_invitations")
      .update({ expires_at: new Date().toISOString() }).in("session_hash", hashes);
  }
  return response;
}

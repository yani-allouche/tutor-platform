# LessonPip

A lesson workspace for independent language tutors. Open /demo to try the café lesson without an account.

## Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.
4. Run:

```bash
npm install
npm run dev
```

Guest whiteboard edits are temporary. Saving lessons requires a configured Supabase project and a tutor account.

## Optional lesson sharing

1. Apply `supabase/lesson-sharing.sql` once after the main schema. The invitation table is restricted to the server role. Do not grant student access to tutor tables or make storage public.
2. Set `SUPABASE_SECRET_KEY` (or the legacy `SUPABASE_SERVICE_ROLE_KEY`) on the server only. Never prefix these secrets with `NEXT_PUBLIC_`.
3. Set `LESSONPIP_URL` to the canonical HTTPS origin, `RESEND_API_KEY` to a sending key and `LESSONPIP_FROM_EMAIL` to an address on a verified Resend domain. Disable email link tracking so the fragment containing the invitation is preserved. Restart the app after configuring it.

Students open the invitation in their browser. First use binds the invitation to that browser for seven days, without creating a tutor account. Close lesson keeps access. Sign out ends all reader sessions on that device and requires new invitations. Each grant is independent. Revoke a grant from Share lesson to block future reads. Previously loaded content cannot be withdrawn. Signed file links remain usable for up to one hour or the remaining grant lifetime, whichever is shorter at issue. Refresh to see the latest saved changes.

Invitations store the recipient address and hashed credentials. Expired records are not automatically purged. The app checks for ten invitations per tutor in the previous hour. Configure retention, provider limits and delivery monitoring before wider use.

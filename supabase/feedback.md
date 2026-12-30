# Lesson feedback

1. Run `supabase/feedback.sql` as project owner in the Supabase SQL Editor. It is safe to rerun.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and the server secret `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`) on the app server. Never expose the secret in client code. Restart the app after changing environment variables. No invitation or email settings are required.
3. Use `supabase/feedback-tally.sql` in SQL Editor to see submission counts by source and answer. Answer labels are in `lib/feedback.ts`. If adding a choice, also update the database check constraint.

The public form accepts one predefined answer from demo, guest or workspace. The source is reported by the browser, not proof of identity. No form text, tutor, student, lesson or device identifier is stored. The database supplies a random row ID and submission time. Rows persist until removed by an administrator. The tally counts responses, including repeat submissions. A retry after a lost response may count twice.

Client roles cannot query or write the table directly. The server role can insert only the source and choice. The API returns 204 after a confirmed insert and 503 on missing configuration, permissions or database failure. There is no log fallback. Vercel Analytics is optional and receives the predefined answer only after success. Earlier analytics events and logs are not imported.

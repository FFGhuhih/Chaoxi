# Supabase quiz and admin setup

The website code calls two Supabase Edge Functions. Apply the SQL migration and deploy these functions before enabling the live quiz or management panel.

## 1. Apply the database migration

In the Supabase Dashboard, open **SQL Editor**, create a query, paste the contents of:

`supabase/migrations/202612060001_quiz_admin.sql`

Run it once. The three tables have Row Level Security enabled and do not grant browser users direct access. The Edge Functions use the server-side service role key.

## 2. Prepare Google Sheets access

Enable the Google Sheets API in the Google Cloud project for the service account. Keep the service-account JSON key private. In the Supabase Dashboard, open **Edge Functions → Secrets** and add:

- `GOOGLE_SERVICE_ACCOUNT_JSON`: the complete JSON key file contents
- `GOOGLE_SPREADSHEET_ID`: the ID between `/d/` and `/edit` in the Google Sheets URL

Do not add either value to this repository or to browser code. Share the spreadsheet with the service account email as an Editor. The function finds the answer-key tab by its column headings. It requires the 20 answers for the selected professional and level to be filled in.

The function creates these tabs if they do not exist:

- `測驗結果`: one row per submission
- `作答明細`: one row per question, including the selected answer, correct answer, and points

## 3. Deploy the Edge Functions

Link the Supabase CLI to project `bjnjkmgldlfnxnvkzceq`, then deploy both functions from the repository root:

```text
supabase functions deploy submit-quiz
supabase functions deploy admin-api
```

The shared Edge Function code allows the production website origins `https://chaoxi-olive.vercel.app` and `https://ffghuhih.github.io`. If deploying through the Supabase Dashboard editor, update the shared `core.ts` CORS helper and redeploy both `admin-api` and `submit-quiz`; Vercel only publishes the website files and does not deploy Supabase Edge Functions.

Supabase supplies `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to the functions. Never add the service-role key to GitHub Pages.

## Access rules

The Discord ID `1091014946554400829` is the fixed Owner. The Owner can grant or revoke Admin access for users who have signed in at least once. Admins can view user profiles, scores, and answer details, but cannot change roles. The browser cannot directly read or change the protected database tables.

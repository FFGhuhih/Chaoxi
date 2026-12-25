# Supabase quiz and admin setup

The website code calls two Supabase Edge Functions. Apply the SQL migration and deploy these functions before enabling the live quiz or management panel.

## 1. Apply the database migration

In the Supabase Dashboard, open **SQL Editor**, create a query, paste the contents of:

`supabase/migrations/202612060001_quiz_admin.sql`

Run it once. The three tables have Row Level Security enabled and do not grant browser users direct access. The Edge Functions use the server-side service role key.

For workspace member lists, workspace role assignment, and workspace announcements, also run `supabase/migrations/202612250001_workspace_memberships.sql` in SQL Editor. Run `supabase/migrations/202612250002_workspace_role_names.sql` as well to store the display names for Discord roles. Run `supabase/migrations/202612250003_single_workspace_owner.sql` to enforce one Owner per workspace; if a workspace currently has multiple Owners, the most recently granted remains Owner and the others become Admins. Run `supabase/migrations/202612250004_admin_audit_logs.sql` to enable the management activity log. These statements are safe to re-run. The workspace and admin pages need the updated `admin-api` function after the migrations are applied.

When updating `admin-api` in the Supabase Dashboard editor, its file list must contain both `index.ts` and `core.ts`. Use `supabase/functions/admin-api/index.ts` and `supabase/functions/admin-api/core.ts`; the import is relative to the function folder. Deploying only `index.ts` causes a “Module not found” bundle error.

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

To show Discord role names instead of IDs, add `DISCORD_BOT_TOKEN` in **Edge Functions → Secrets**. The bot must be in both workspace servers. The function uses it only to read each server's role list, then translates the member's role IDs to names. Do not paste the token into the site, SQL Editor, or GitHub.

## Access rules

The Discord ID `1091014946554400829` is the fixed Owner. The Owner can grant or revoke website Admin access and is the only website role that assigns workspace Owners. Website Admins and each workspace Owner can assign workspace Admins from that workspace's management page. Workspace Owners and Admins manage that workspace's announcements there; the Nanhui workspace page also contains the developer baseline results and answer details. The browser cannot directly read or change the protected database tables.

## Vercel Web Analytics in the admin panel

The Admin analytics page reads the last seven days of production Web Analytics through Vercel's Web Analytics API. Add a Vercel access token as an Edge Function secret named `VERCEL_ACCESS_TOKEN` (the token must be allowed to read the `chaoxi` project under team slug `ffghuhih`), then deploy the updated `admin-api` function. Keep this token in Supabase Secrets; never put it in site JavaScript or commit it. Web Analytics must also be enabled for the Vercel project.

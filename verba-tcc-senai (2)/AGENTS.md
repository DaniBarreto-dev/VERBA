<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

<!-- AGENT-MEMORY:BEGIN -->
- Keep the authenticated session and user transactions in a shared React context above the routes, backed by Lovable Cloud, so navigation preserves state and stored data survives reloads.
- Keep financial calculations in a pure browser-safe module with focused tests so totals and chart aggregates use one source of truth.
- Define application styling and chart colors through semantic tokens in the global stylesheet so both themes stay consistent.
<!-- AGENT-MEMORY:END -->

- Apply the selected period through the shared pure finance model before rendering summaries, charts, table rows and CSV exports, so all outputs describe the same month and year.
- Open Finance uses Pluggy: secrets stay in src/lib/pluggy.server.ts, the widget loads from Pluggy's CDN in the browser, and imported transactions are saved under the signed-in user's RLS session so data stays isolated.
- Profile photos use owner-folder RLS in a private bucket and refreshed signed URLs; keep files private to prevent exposing account identities.
- Own-account deletion revalidates Auth, derives the target only from the session, removes private photos, then deletes Auth with cascading profile/financial foreign keys; never accept a target user ID from the client.
- Investments live in their own `investments` table (owner RLS, cascade from profiles) with pure math in src/features/finance/investments.ts, kept out of transaction totals so cash flow and wealth stay separate; include it in account export.

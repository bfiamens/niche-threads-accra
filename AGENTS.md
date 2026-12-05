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

## Application architecture
- Keep styling suggestions deterministic and stock-aware in the shared styling module; never present pre-orders as ready-to-wear stock.
- Store original sale prices separately from current prices; order totals always use current database prices.
- Owner mutations use authenticated server functions with a server-side role check; customer profiles never contain roles.
- Newsletter collection stores explicit consent through a validated database function; sending campaigns requires a dedicated marketing service.
- Enforce launch checkout gates and ordered-size validation in database triggers so direct RPC calls cannot bypass storefront restrictions.
- Keep owner statistics in the shared owner-stats module and render them through OwnerOverview; enquiries reuse stored contact and quote records, with external reply links rather than implying live chat.
- Provide Gmail and copy-address alternatives alongside email-app reply links in the shared owner contact control because some browsers have no mail handler.
- Serve the owner workspace at authenticated /admin without storefront chrome; /owner redirects for old bookmarks, and its account shortcut is role-gated. URL separation is not authorization: server-side owner checks remain mandatory.

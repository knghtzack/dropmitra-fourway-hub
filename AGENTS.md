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

## DropMitra
- Migration destination configuration is inert until account restoration and destination schema are verified; do not switch generated clients to an unprepared backend because it breaks existing sign-in.
- Destination customer profiles mirror the existing account fields and use owner-only authenticated policies; profile preparation alone never activates destination auth, preserving current logins until restoration is verified.
- Customer footer links to public policy, help and enquiry routes, never operational partner/rider/admin screens; support content shares a bilingual layout and does not claim to submit requests without a connected contact channel.
- Support chat uses the existing browser-local demo store with a customer thread ID in localStorage and a separate Admin inbox; it is not a private, cross-device production support service.
- Each role (/customer, /partner, /rider, /admin) is a separate screen with no links between them; / redirects to /customer. They live in one codebase sharing `src/lib/store.tsx`; the durable copy of shops, products, orders and support chat is the owner's own database (`src/lib/db.ts` + `src/lib/persist.ts`), with the browser copy kept as an instant cache.
- Pricing logic stays pure in `src/lib/pricing.ts` with tests in `src/test/pricing.test.ts`; UI never recomputes fees itself.
- Order transition guards live in `orderWorkflow.ts` and are shared by store actions and customer timers; replacement stays in the same shop at the paid item price to avoid changing payment and delivery quotes in the demo. Refund records are simulations until a real payment provider is integrated.
- Distance delivery uses browser-side OSRM road routing through saved stores in catalog order, ending at the customer; route keys prevent stale quotes, and order snapshots preserve the quoted kilometres and fuel price. Missing configuration retains labelled demo zone estimates; configured routing failures block payment rather than fabricate distance.
- Maps use OpenStreetMap via Leaflet (dynamic import, browser-only) and Nominatim reverse geocoding; user chose OSM over Google Maps.
- Customer accounts use Lovable Cloud auth with phone + password: phone maps to `<phone>@phone.dropmitra.app` (src/lib/account.ts), auto-confirm on since that address can't receive mail; profile lives in `public.profiles` and is mirrored into the local store for checkout prefill.

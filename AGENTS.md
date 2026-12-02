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
- Customer auth and durable application data share the owner-managed browser client with isolated persistent session storage; generated Cloud clients remain untouched and legacy sessions are never imported.
- Destination customer profiles mirror the existing account fields and use owner-only authenticated policies; initialize missing profiles from the authenticated user's metadata, never from cached guest details.
- Phone-alias signup checks provider settings first and requires auto-confirm; never create an unreachable account or report signup success without a session.
- Customer footer links to public policy, help and enquiry routes, never operational partner/rider/admin screens; support content shares a bilingual layout and does not claim to submit requests without a connected contact channel.
- Support chat uses the existing browser-local demo store with a customer thread ID in localStorage and a separate Admin inbox; it is not a private, cross-device production support service.
- Each role (/customer, /partner, /rider, /admin) is a separate screen with no links between them; / redirects to /customer. They live in one codebase sharing `src/lib/store.tsx`; the durable copy of shops, products, orders and support chat is the owner's own database (`src/lib/db.ts` + `src/lib/persist.ts`), with the browser copy kept as an instant cache.
- Pricing logic stays pure in `src/lib/pricing.ts` with tests in `src/test/pricing.test.ts`; UI never recomputes fees itself.
- Order transition guards live in `orderWorkflow.ts` and are shared by store actions and customer timers; replacement stays in the same shop at the paid item price to avoid changing payment and delivery quotes in the demo. Refund records are simulations until a real payment provider is integrated.
- Distance delivery uses browser-side OSRM road routing through saved stores in catalog order, ending at the customer; route keys prevent stale quotes, and order snapshots preserve the quoted kilometres and fuel price. Missing configuration retains labelled demo zone estimates; configured routing failures block payment rather than fabricate distance.
- Maps use OpenStreetMap via Leaflet (dynamic import, browser-only) and Nominatim reverse geocoding; user chose OSM over Google Maps.
- Customer accounts use the owner-managed auth client with phone + password: phone maps to an internal email address in `src/lib/account.ts`; private profiles live in `public.profiles` and are mirrored into the local store for checkout prefill.
- Admin screen is gated by `AdminGate`: owner-backend sign-in plus `has_role(uid,'admin')` from `public.user_roles`; grant admins by inserting rows there, never via profile fields. Why: roles must not be user-editable.
- Admin panel navigation is a grouped sidebar (mobile: scrolling chips) with the section in `?tab=`; analytics and ratings live in `AdminInsights.tsx`. Why: one organised panel with linkable sections.
- Shop opening hours (`opensAt`/`closesAt`, `dm_shops.opens_at/closes_at`) are checked only via `isShopOpen` in `src/lib/shopHours.ts`; never read `shop.open` alone in customer UI. Why: manual switch and hours must agree everywhere.
- Partner/Rider screens use DemoGate (src/components/dm/DemoGate.tsx): fixed public demo ID/password in sessionStorage. Why: user asked for a demo login; not real access control.
- Order item displays share OrderItems and resolve photos through the catalogue's product-ID asset map, with a missing-photo fallback; why: all roles show consistent photos without changing booked order data.
- Never put rider GPS in the publicly readable demo order store; tracking must use authenticated rider assignments and order-scoped reads before collecting coordinates, because live location is private data.

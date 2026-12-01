# Distance-based delivery
- [x] Add optional store coordinates and petrol price controls to the demo Admin screen.
- [x] Calculate road distance from pickup stores to the customer and apply 45 km/L fuel pricing.
- [x] Preserve quoted distance on orders; verify pricing and mobile checkout.

# Order confirmation
- [x] Enforce 60-second cancellation and immediate partner lock; test boundary rules.
- [x] Refresh the 30-second partner siren on incoming orders and alert Admin on rejection.
- [x] Add customer-confirmed stock replacements and clearly labelled demo refunds; verify across role screens.

# Customer footer
- [x] Add bilingual footer and linked policy, help, contact and joining pages without links to operational role screens.
- [x] Verify footer navigation and phone layout.
- [x] Add chat-only support for complaints and enquiries, with an Admin reply inbox.
- [x] Add India and WideLab.site credits with social icons aligned on the right.
- [ ] Link social icons to profiles — waiting for the user's profile URLs.

# User-managed database migration
- [ ] Replace the exposed destination service-role credential — user must invalidate it in their own project's key settings; never use the pasted credential.
- [x] Connect the Supabase MCP connection so schema and data work runs without pasted keys.
- [x] Confirm preservation of existing accounts rather than starting fresh.
- [x] Record destination URL and public key; verify the destination accepts the key without switching the running app.
- [x] Prepare private customer profile storage in the destination database and verify owner-only policies.
- [x] Explain how to download the account-preserving database export and upload it for migration.
- [ ] Transfer and verify existing accounts and profiles before switching the app — waiting for the exported account backup; destination has zero accounts.
- [ ] Verify destination phone/password signup settings — email confirmation is currently enabled, but mapped phone addresses cannot receive confirmation emails; do not change this without explicit approval.
- [x] Move shops, products, orders, parchi, settlements and support chat into the owner's database, with the browser copy kept as an instant cache.
- [x] Verify a placed order reaches the owner's database and reads back in the customer's order list and the partner queue.
- [ ] Put role-based access on the stored tables — today any visitor holding the app's public key can read and write them.
- [ ] Link customer sign-in to the owner's database and retire the current sign-in backend — blocked until account restoration and destination signup settings are verified.
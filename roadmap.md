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
- [ ] Finish the Supabase MCP connection — user must approve the OAuth card; tools load from the next turn and replace pasted keys.
- [x] Confirm preservation of existing accounts rather than starting fresh.
- [x] Record destination URL and public key; verify the destination accepts the key without switching the running app.
- [ ] Transfer and verify existing accounts and profiles before switching the app — waiting for the current database export; destination profiles are not yet available.
- [ ] Move browser-local shops, products, orders and support chat to persistent storage with role-based access.
- [ ] Verify customer sign-in and each role's workflows against the destination before retiring the current backend.
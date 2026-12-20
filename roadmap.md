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
- [x] Confirm account migration choice — user now chose fresh accounts; existing customers must register again and no account backup is needed.
- [x] Record destination URL and public key; verify the destination accepts the key without switching the running app.
- [x] Prepare private customer profile storage in the destination database and verify owner-only policies.
- [x] Explain how to download the account-preserving database export and upload it for migration.
- [x] Skip existing-account restoration per the user's fresh-account choice; leave the old accounts untouched.
- [x] Enable usable destination phone/password signup — verified email confirmation is off and email/password signup is enabled; retain the guard if settings change.
- [x] Move shops, products, orders, parchi, settlements and support chat into the owner's database, with the browser copy kept as an instant cache.
- [x] Verify a placed order reaches the owner's database and reads back in the customer's order list and the partner queue.
- [ ] Put role-based access on the stored tables — today any visitor holding the app's public key can read and write them.
- [x] Link customer sign-in, sign-out, persistent sessions and private profiles to the owner's database for fresh accounts; leave generated clients and old accounts untouched.
- [x] Test account routing and profile initialization; verify mobile signup protection and desktop login rejection against the actual destination.
- [x] Verify successful signup, profile initialization and save, session reload, sign-out and returning login from a fresh browser against the owner's backend; five account tests also pass.

# My Account organization

- [x] Reorganize the account summary, editable details, expandable orders and grouped help links without changing sign-in or pricing.
- [x] Verify signed-in editing/saving, orders, chat navigation, Hindi/English and phone/desktop layout; account tests pass.

# Partner and Rider working panels

- [x] Rebuild both panels for mobile and desktop with clear order actions, navigation and useful summaries.
- [x] Add Partner stock controls, opening hours, order history and correct post-settlement earnings.
- [x] Add Rider delivery history, cash status, earnings and bonus progress.
- [x] Add automatic backend refresh, manual retry and visible save/offline status across role screens.
- [x] Test settlement rules and verify both complete panels at 360px and on desktop; order handoff verified and original order restored.

# Order photos

- [x] Show catalogue photos on customer tracking/history, partner orders, rider pickups/history and admin order views.
- [x] Verify a real saved partner order photo loads at 360px and desktop with no overflow or console errors; other role views share the same display.

# Compact orders and rider tracking

- [x] Make customer order cards compact and add a Track Rider view with an honest unavailable state; phone layout and button flow verified with a signed-in fixture.
- [x] Confirm individual rider accounts instead of shared Rider demo access — approved by the user.
- [ ] Replace Rider demo access, add authenticated rider assignments and order-scoped live GPS — waiting for permission to use the owner's connected database update tool, because the standard Cloud migration tool targets a different database.
- [ ] Verify rider sign-in, assigned-delivery GPS sharing, customer tracking and denial of unrelated-account access against the owner's database.

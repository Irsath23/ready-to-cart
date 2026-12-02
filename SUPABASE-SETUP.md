# Optional guide: reconnect shared syncing

**Current status:** Supabase is disconnected from the app pages. They do not load the Supabase client, sign-in, or shared-sync scripts. Following this guide reconnects the optional **demo-only shared snapshot**. This file describes that existing snapshot. It is not the production customer-data design. For the production data model and remaining launch work, see [`LIVE-STORE-SETUP.md`](LIVE-STORE-SETUP.md) and [`supabase/production-schema.sql`](supabase/production-schema.sql).

The project currently syncs its pages in one browser using local browser storage. The optional Supabase connection adds a shared state for signed-in workspace members. It requires internet access and a Supabase project managed by the adult responsible for the store.

## One-time setup

1. Create a Supabase project and keep its Project URL and public anon/publishable key handy. Never use a `service_role` key in this website.
2. Open **SQL Editor** in the Supabase dashboard and run [`supabase/schema.sql`](supabase/schema.sql).
3. In **Authentication → Users**, create the owner account with an email and password. Copy its user UUID and run the owner membership insert at the bottom of the SQL file, replacing `USER_UUID` with that UUID. Create additional accounts there and insert each UUID into `workspace_members` to grant access.
4. In Project Settings → API, copy the Project URL and public anon/publishable key into [`supabase-config.js`](supabase-config.js).
5. Start the app through VS Code’s **Run and Debug** button, open the app pages, and sign in to the shared sync panel on each device with a workspace member account.

## What syncs and safety limits

The current prototype syncs the app’s shared JSON state: products, stock, offers, orders, customer profile/address data, and delivery locations. Every workspace member can read and edit that shared state, so only add trusted team accounts. Use fictional/demo customer data only; this single shared-state design is not suitable for real customer information or production transactions. A production release needs separate customer-scoped records and server-checked staff roles. Use a secure hosted website for live GPS location sharing; the local VS Code server only works on the current computer.

Changes save after a short pause and arrive on connected pages through Supabase Realtime. The browser also keeps its existing local copy. Simultaneous edits can overwrite one another because this prototype syncs one shared document; it does not merge concurrent changes.

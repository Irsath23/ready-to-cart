# Path from demo to a live store

The shopper, store, rider, and admin pages are still a demonstration. This project does not currently authenticate real customers, charge payments, or keep production orders. Do not use it to accept real customer data or money yet.

There is also a separate read-only Monitor page. It summarizes the same local demo data and is not an authenticated operations system.

Rider registration saves only a demo reference, display name, area, vehicle, availability, and application status. Admin can record a brief issue note against the reference and track it from Open to In review to Resolved. These records stay in browser storage, are not monitored as alerts, and must not contain identity documents or real contact details. A responsible adult/business owner must design and operate any real personnel and incident process with secure access controls and appropriate safeguards.

## Production data foundation

`supabase/production-schema.sql` defines separate tables for profiles, addresses, products, inventory, orders, order items, payment attempts, staff roles, delivery locations, minimal delivery-partner records, and partner issue records. Row policies scope addresses and orders to the signed-in customer, scope store work to assigned stores, and scope live rider locations to the assigned rider and order customer. Money is stored as integer paise. Client apps have no direct write permission for orders or payment attempts; a server function must create and verify them. Partner records contain verification status only; they have no fields for Aadhaar/licence numbers or document files, and partner-profile writes are server-only.

Use a fresh Supabase project for production and have a responsible adult/business owner review and apply the schema. The older `supabase/schema.sql` and `workspace_state` table are demo-only: they share one full app snapshot with workspace members and must not hold live customer data.

## Work still required before launch

1. Wire customer phone OTP to Supabase Auth and configure a permitted SMS sender, rate limits, and bot checks. Supabase phone sign-in requires a configured SMS provider; local demo codes do not verify phone ownership.
2. Build and deploy authenticated server functions that read prices and stock from the database, reserve inventory safely, calculate totals on the server, create payment orders, verify payment signatures, and process payment webhooks.
3. Connect each separate app page to the production tables and server functions. The current pages still read and write browser demo data.
4. Have the responsible adult/business owner configure the payment provider, complete its business checks, and keep all payment secrets in server-side function secrets. Never put a payment secret in `app.js`, `supabase-config.js`, or browser storage.
5. Confirm product names, halal status, current packaging photos, prices, tax handling, stock, delivery districts, delivery terms, refund process, and privacy notices before accepting orders.
6. Host the apps and server functions on HTTPS, configure a domain and production database backups, and test authentication, concurrent stock, order cancellation, payment failure, refund, and live tracking with provider test credentials before any live mode.
7. Move delivery cities, areas, PIN codes, store assignments, ETAs, and map coordinates into the production database and restrict changes to authorized staff. The Admin → Delivery areas editor currently changes only this browser's demo configuration; a newly added city's pickup point is approximate until the real store location and map coordinates are configured.
8. Build a secure, adult-owner-managed partner onboarding and incident workflow. Keep raw identity documents with an authorized verification provider, and send only the minimum verification result to the app. Do not add Aadhaar numbers, driving-licence numbers, photo files, or document links to browser storage or these tables. The current partner schema is a foundation and is not connected to the demo forms.

## Delivery partner identity checks

The Rider dashboard lists Aadhaar verification, driving licence verification, and a profile photo as production onboarding requirements. The demo does not accept or store scans or photos. Before launch, the responsible adult/business owner should select an authorized verification provider and confirm its privacy, security, retention, and consent process. Keep raw identity documents out of browser storage and the shared demo database; store only the minimum verification result needed for operations.

Payment gateways require an order created by the server and server-side payment verification. A browser success message alone must never mark an order paid. Keep payment integration in test mode until the responsible adult/business owner completes the provider setup and review.

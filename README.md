# Ready to Cart

A browser-based grocery shopping demo. It uses browser storage and has no build step or package installation.

## Open the app

Open `ReadyToCartProject.code-workspace` in VS Code and use **Run and Debug**. Choose Shopper, Store, Rider, Admin, or Monitor for Chrome or Edge. Every launch uses the same local address (`http://127.0.0.1:8000`) and starts the local server if needed, so the separate pages can share updates when they are open in the same browser profile. Do not open the files directly as `file://` pages for this workflow.

The catalogue contains 62 English-named listings: 54 grocery products, including seven halal poultry listings, plus four pet-care and four garden products. Alcohol listings are excluded from the human grocery catalog. The catalogue displays every matching product in one scrolling list.

## Pages

1. Shopper — `index.html`
2. Store — `store.html`
3. Delivery partner — `rider.html`
4. Admin — `admin.html`
5. Monitor — `monitor.html` (read-only overview and workflow)

The five apps do not link to or embed each other. Each has its own page, app icon, and modern header logo.

## App icons

Role-specific SVG icons appear in each app's browser tab. Each page also has its own install manifest so it can be installed separately with its matching icon when hosted on HTTPS or localhost.

The modern logo appears in its own app header. Modern and classic logo files for each app are in `assets/logos`.

## Delivery district

Customers choose a city and delivery area when adding or editing an address. Admin → Delivery areas can edit the city options, PIN code, area name, store, ETA, and map coordinates. These settings sync to the other pages in the same browser profile. They remain demo data; changing a city does not create a real store or live service coverage.

## Delivery partner records

The demo saves the partner application reference, fictional display name, area, vehicle, availability, and review status in this browser. Admin → Partner incidents can record an issue against that reference and move it through Open, In review, and Resolved. Records stay in this browser profile; this is not an alerting or secure personnel system. Do not enter real contact information or identity-document details. Pending or declined demo applications can be restarted in Rider registration.

The production SQL foundation adds `delivery_partners` and `delivery_partner_incidents` with row-level security. It stores verification status only, has no Aadhaar/licence/document fields, and is not connected to the demo forms. A responsible adult/business owner must review any real deployment.

## Billing and payment demo

The bill itemizes item subtotal, coupon discount, delivery fee, and handling fee. A valid coupon is required to continue once entered; clear an inactive, expired, or ineligible code to proceed without it. Payment choices are demonstrations only: no money is charged, collected, or marked paid. Order amounts are estimates.

## Product images and data

Most product photographs are bundled in `assets/products`. Corrected close-up photos for curd, paneer, toor dal, sugar, Tata Salt, and Tata Tea Premium load from their image sources and need an internet connection. Raw whole duck and whole chicken are listed as halal products and use matching fresh poultry photos; check the current package label before a real purchase. Prices and inventory are demonstration values. Photo source pages are listed in `assets/products/IMAGE-SOURCES.md`.

The CSV catalogue is `grocery_database.csv`. Product cards show real photographs matched to the listed item; there are no animated, 3D, or illustrated product images. The app shares edits between open project pages in one browser when they use the same local web address and browser profile. It does not sync across devices or separate browser profiles.

## Live delivery map

Order tracking shows an interactive 3D street map inside the Shopper page, with extruded buildings, pickup and delivery markers, a route line, and a camera that follows the rider. It uses MapLibre GL JS with OpenFreeMap/OpenStreetMap data; an internet connection is required. Until GPS sharing begins, the Chennai pickup and delivery pins are approximate. Location sharing needs the partner's permission and a secure website or `localhost`.

The home page displays every active coupon offer. Turn each offer on or off in Admin → Offers; paused offers are hidden from shoppers. Delivery costs ₹25 once per order if any selected product is priced below ₹500, and is free when all selected products are priced at ₹500 or more. A ₹5 handling charge applies per order. The cart and checkout show these charges separately.

## Hosting

This is a static website. Keep the HTML pages, JavaScript files, `styles.css`, CSV, and `assets` folder together when hosting it. The app is currently in local-only mode: Supabase scripts are not loaded, staff sign-in is off, and changes stay in this browser profile. `SUPABASE-SETUP.md` is retained only as an optional guide if you intentionally reconnect later.

This project is not ready to accept live customer orders or payments. See [`LIVE-STORE-SETUP.md`](LIVE-STORE-SETUP.md) for the secure data foundation and launch work that remains.

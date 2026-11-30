# THE GIFTING HUB — Phase 3 source

Premium personalised-gifts commerce starter built with Next.js 14, Supabase and Razorpay. Phase 3 extends the Phase 2 commerce starter with customer order tracking, photo zoom/rotation controls in the live customizer, admin inventory adjustments, low-stock reporting, and an inventory movement audit trail.

## Included
- Customer catalogue, customizer preview, cart and checkout
- COD and Razorpay order creation/signature verification foundation
- Server-side catalogue price validation (client-submitted prices are ignored)
- Admin login with an HTTP-only, SameSite=Strict, 8-hour signed session cookie
- Admin order list and status updates: NEW, ACCEPTED, PROCESSING, SHIPPED, DELIVERED, CANCELLED
- Supabase products table with stock quantity and starter product records
- Admin inventory management with low-stock indicator and stock movement history
- Customer order tracking by order number + checkout phone number
- Customizer image zoom, rotate-left/right and reset controls; preview export is attached to cart item
- WhatsApp Cloud API + Resend email notification hooks
- Capacitor configuration and Android/iOS preparation scripts

## Local setup
1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local` and set every required value.
3. Set `ADMIN_PASSWORD` to a long unique password and `ADMIN_SESSION_SECRET` to a cryptographically random secret of at least 32 characters.
4. Create a Supabase project and run `supabase/schema.sql` in its SQL editor.
5. Install dependencies with `npm install`.
6. Run `npm run dev`, then open `http://localhost:3000`.
7. Admin login: `http://localhost:3000/admin/login`.

Generate a strong session secret, for example with Node: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

## Android and iOS packaging
This Next.js app currently uses server-side routes, so it is not a standalone static bundle. Capacitor is configured to load the deployed HTTPS website using `CAPACITOR_SERVER_URL`. Set that variable to your deployed domain, install the Capacitor platforms, then run:

```bash
npm install
npm install -D @capacitor/cli
npx cap add android
npx cap add ios
npx cap sync
npx cap open android
npx cap open ios
```

Build Android in Android Studio. Build iOS in Xcode on macOS. Apple App Store review may reject a basic website wrapper without meaningful native functionality; add and test native features (e.g. push notifications, share sheet, camera/photo picker, app links) and follow current store policies before submission. iOS builds require macOS and an Apple developer account.

## Production blockers — do not skip
- The admin password login is a starter single-admin gate, not a full multi-user identity system. Add rate limiting, password rotation, recovery, audit logs and MFA before launch.
- Configure Supabase backups, RLS, least-privilege access and secure secret storage. The service-role key must remain server-only.
- Configure Razorpay webhooks and verify payment state server-side. Do not rely only on the browser callback. Test failed, pending, duplicate and refunded payments.
- The product prices in `lib/catalog.ts` are server-authoritative for this MVP. Keep this catalogue in sync with the `products` table; the next iteration should read active product/stock records from the database and decrement stock atomically.
- Image data is currently carried in the cart payload. Before production, use authenticated Supabase Storage uploads, file size/type checks, signed URLs, retention rules and malware scanning.
- WhatsApp business-initiated messages generally require approved templates. Check API responses, consent and retries. Verify sender domain for email deliverability.
- Add privacy policy, terms, shipping/return/refund policy, GST/invoice requirements, shipping partner integration, customer order tracking, CAPTCHA/rate limits and security testing.
- The current Capacitor remote URL configuration is a packaging starting point, not a generated or store-approved Android/iOS binary.


## Phase 3 additions
- Customer order tracking: open `/track`, enter the order number and the same phone number used at checkout. The API returns only a limited set of order fields after matching both values.
- Admin inventory: open `/admin` after login. Adjust stock and save; stock changes are recorded in `inventory_movements`. Low stock is currently defined as 5 units or fewer (`low_stock_products` view).
- Customizer: upload an image up to 8 MB, zoom, rotate, reset, and add the design preview to cart. This is a visual proof only; production printing still needs product-specific print templates/bleed-safe zones and verified file storage.
- Run the updated `supabase/schema.sql` in the Supabase SQL editor to create the inventory movement table and low-stock view. Existing tables are retained.

## Phase 3 testing notes
This source package has not been validated by a production build or live Supabase/Razorpay test in this environment. Before launch, run `npm install`, `npm run build`, apply the SQL migration, test admin login and inventory updates, and test order tracking with a real test order. Inventory is currently manually adjustable in admin; automatic atomic stock deduction/reservation at checkout remains a production-hardening task.

## Phase 4 — fulfilment & operations
See `docs/PHASE4.md`. New schema adds atomic order stock deduction/restoration, shipment tracking fields, and invoice numbering. Admin endpoints: `PATCH /api/admin/orders/:id/shipping` and `GET /api/admin/invoices/:id`. Apply the updated `supabase/schema.sql` before testing. Invoice output is printable HTML; use browser Print → Save as PDF.

## Phase 5 — customer accounts, wishlist, coupons and rewards foundation

Phase 5 adds `supabase/phase5-migration.sql` (run after `supabase/schema.sql`), a server-side coupon validation endpoint at `POST /api/coupons/validate`, a customer-owned wishlist endpoint at `POST /api/wishlist`, and an account feature/setup page at `/account`.

### Phase 5 setup
1. Run `supabase/phase5-migration.sql` in Supabase SQL Editor after the base schema.
2. Keep `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_SUPABASE_URL` configured. Never expose `SUPABASE_SERVICE_ROLE_KEY` in browser code.
3. Enable Supabase Auth Email OTP or magic links and configure allowed redirect URLs for your deployed domain. The account page documents this setup; a complete customer sign-in/profile editor UI is still a follow-on task.
4. Example coupon `WELCOME10` is seeded for testing (10% off, minimum ₹499, max ₹250, 500 uses). Remove or edit this example before launch.
5. Coupon endpoint accepts `{ "code": "WELCOME10", "subtotal": 1000 }` and returns the server-calculated discount. Checkout must call this endpoint and revalidate the coupon again when creating the order; never trust a browser-calculated discount.
6. Wishlist endpoint expects `{ "accessToken": "<Supabase user access token>", "action": "list" }`, or `action: "add"/"remove"` with `productSlug`. Supabase RLS restricts records to the authenticated owner.

### Phase 5 implementation boundaries
- Customer profile, wishlist, coupon, redemption and reward-ledger database structures are included.
- Coupon validation and wishlist API endpoints are included.
- Referral-code generation/attribution, reward-point earning/redemption, customer-facing OTP login UI, full profile editor, order history dashboard and automated WhatsApp/push notifications still require implementation and end-to-end testing before production.
- The migration intentionally does not expose coupon or reward tables to anonymous users. Build privileged coupon redemption and reward changes through authenticated server routes with rate limiting and transactional checks.

## Phase 6 — customer portal and app groundwork

Phase 6 replaces the previous account information placeholder with a working Supabase email magic-link sign-in screen, customer profile editor, referral-code display/copy, reward-points display, and customer order history. It adds verified-token server endpoints at `GET/PATCH /api/customer/profile` and `GET /api/customer/orders`. The order-history endpoint scopes results to the authenticated email and returns only order summary fields.

### Phase 6 setup
1. Run `supabase/phase6-migration.sql` after the base schema and Phase 5 migration.
2. In Supabase Authentication, enable Email OTP/magic links and add your deployed `/account` URL to allowed redirect URLs.
3. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and server-only `SUPABASE_SERVICE_ROLE_KEY`.
4. Sign in at `/account`, follow the email link, then save the customer profile. The server creates a referral code when the profile is first saved.
5. Customer orders are matched by the authenticated email address used at checkout. Ensure checkout email is the same as the account email.

### Phase 6 boundaries
- This phase does not activate referral bonuses, point earning/redemption, OTP SMS, push delivery, or native push registration. It displays the existing reward ledger balance and referral code only.
- `customer_devices` is groundwork for a future push-token registration endpoint; no push provider is configured.
- Capacitor still loads the deployed HTTPS website. Android/iOS projects and store-ready binaries are not generated by this source archive. iOS packaging requires macOS/Xcode.
- Before production, add rate limits/CAPTCHA to auth and profile endpoints, verify email ownership, test RLS and service-role handling, add privacy/terms policies, and complete end-to-end testing.

## Phase 8 — launch preparation
See `docs/PHASE8-LAUNCH.md`. This phase adds PWA manifest/icon and a conservative service worker, robots/sitemap metadata, and `GET /api/health` for environment-variable presence checks. Set `NEXT_PUBLIC_SITE_URL` to the actual HTTPS domain before deployment. This is launch preparation, not a claim that the service is production-ready; complete the tests and legal/security checklist in the Phase 8 guide.

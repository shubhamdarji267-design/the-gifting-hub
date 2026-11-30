# Phase 8 — Launch preparation

This phase adds installable-web-app metadata, a minimal offline fallback shell, crawler metadata, a non-secret configuration health endpoint, and deployment/release instructions.

## New files
- `app/manifest.ts`: PWA manifest served at `/manifest.webmanifest` by Next.js.
- `public/icon.svg`: black-and-gold app icon.
- `public/sw.js` and `components/ServiceWorkerRegister.tsx`: conservative service worker. It does **not** cache API, account, admin, cart, checkout, or non-GET requests.
- `app/robots.ts` and `app/sitemap.ts`: crawler metadata. Set `NEXT_PUBLIC_SITE_URL` to the real canonical HTTPS domain; otherwise sitemap uses `https://example.com` and must not be submitted.
- `GET /api/health`: reports whether core environment variables are present. It never returns their values. It is a configuration check, not a full database/payment connectivity test.

## Local release check
1. Use Node.js 20 LTS or newer and a supported npm release.
2. Copy `.env.example` to `.env.local`; set real values locally. Never commit `.env.local`.
3. Apply base schema and migrations in order: `schema.sql`, `phase5-migration.sql`, `phase6-migration.sql`, `phase7-migration.sql`.
4. Run `npm install`, `npm run build`, then `npm start`.
5. Visit `/api/health`. A 503 means one or more required configuration values are missing. A 200 only means values are present, not that credentials are valid.
6. Test product customization, COD, Razorpay test mode, webhook signature verification, duplicate webhook delivery, failed/pending payment, cancellation/refund, invoice totals, stock changes, customer access boundaries, and admin access.
7. Check `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, and install prompt on supported mobile browsers.

## Suggested hosting
- Deploy the Next.js app to a Node-compatible host (for example Vercel) with environment variables configured in the hosting dashboard.
- Provision Supabase in the intended region; enable Row Level Security on customer-owned tables and verify every policy. Keep the service-role key server-only.
- Configure a real HTTPS domain and set `NEXT_PUBLIC_SITE_URL` and `CAPACITOR_SERVER_URL` to it.
- Configure Razorpay live keys and webhook URL only after test-mode end-to-end checks. Store the webhook secret separately from the API secret.
- Configure WhatsApp Cloud API templates/consent and email sender-domain authentication. Verify retries and delivery failures.
- Set up backups, monitoring, error alerts, rate limits, CAPTCHA where appropriate, and a documented incident/refund process.

## Android and iOS release
The existing Capacitor setup points to the deployed HTTPS website. This archive does **not** contain generated native projects or signed binaries.

```bash
npm install
npx cap add android   # once, from a machine with Android tooling
npx cap add ios       # once, on macOS with Xcode
npx cap sync
npx cap open android
npx cap open ios
```

Build/sign Android in Android Studio. Build/sign iOS on macOS with Xcode and an Apple Developer account. Add and test meaningful native features and review current Google Play/App Store policies before submission. A simple remote website wrapper may not satisfy store review requirements.

## Legal and operational launch blockers
Before accepting public orders, publish business-accurate Privacy Policy, Terms, Shipping, Cancellation, Returns/Refunds, contact details, and GST/invoice terms. Have a CA review tax treatment and invoice fields. Confirm product images, prices, delivery promises, warranty/returns and customer-consent language. Do not claim GST-compliant invoicing until reviewed and validated.

## Known limits
- PWA support is a web install experience, not a native APK/IPA.
- Service worker only provides a network-failure fallback to the home page; it is not full offline shopping.
- The health endpoint checks environment-variable presence only.
- Production readiness still depends on real credentials, database policies, payment/webhook testing, security review, legal review, and deployment-specific checks.

# Phase 7 – Payment, GST and notification foundations

## Included
- Razorpay webhook endpoint at `/api/webhooks/razorpay` with HMAC-SHA256 signature validation and event-id deduplication.
- Admin-protected GST invoice data endpoint at `/api/admin/invoices/:id/gst`.
- Authenticated customer push-token registration endpoint at `/api/customer/push-token` (requires Supabase access token in `Authorization: Bearer ...`).
- Admin-protected WhatsApp test-message endpoint at `/api/admin/notifications/test`.
- Supabase migration `supabase/phase7-migration.sql`.

## Setup
1. Apply `supabase/phase7-migration.sql` after the earlier schema and migrations.
2. Set `RAZORPAY_WEBHOOK_SECRET` in the hosting environment. In Razorpay Dashboard create a webhook pointing to `https://YOUR_DOMAIN/api/webhooks/razorpay`; subscribe to `payment.captured` and `payment.failed`.
3. Set `BUSINESS_LEGAL_NAME`, `BUSINESS_GSTIN`, and `BUSINESS_ADDRESS` only after confirming the registered details.
4. Keep service-role keys and webhook secrets server-side. Never add them to `NEXT_PUBLIC_*` variables.
5. Configure WhatsApp Cloud API credentials and use approved WhatsApp templates for business-initiated customer notifications. The test endpoint sends a text message where Meta policy permits.
6. For push delivery, connect a provider such as FCM/APNs and implement a server-side sender. This phase stores verified customer device tokens; it does not yet deliver pushes.

## Important limitations
- GST endpoint returns invoice data, not a legally certified tax invoice PDF. Existing print invoice remains a basic HTML invoice. Confirm HSN/SAC, tax rates, CGST/SGST vs IGST, place of supply and required particulars with a CA before issuing GST invoices.
- Courier integration remains manual tracking fields; no courier booking/rate API is connected in this phase.
- Razorpay webhook updates payment status, but perform test-mode end-to-end tests before production.
- Verify order table column names and migration compatibility against your Supabase project before deployment.

# Phase 4 — Fulfilment & operations

## Added
- Database trigger deducts stock when an order is inserted. If any line has insufficient stock, the whole order insert fails (transaction rollback).
- Cancelling an order restores committed stock and records compensating inventory movements.
- Shipment metadata columns and authenticated admin endpoint `PATCH /api/admin/orders/:id/shipping`.
- Admin invoice endpoint `GET /api/admin/invoices/:id` returns a printable invoice page; use browser Print → Save as PDF.
- Invoice number assigned when payment status becomes `PAID` or `COD_PAID`.

## Apply and test
1. Back up Supabase first, then run the complete updated `supabase/schema.sql` in Supabase SQL Editor. It is written to be re-runnable for these additions.
2. Ensure every order item contains `slug` and optionally `quantity`. Current checkout sends one unit per cart line; update checkout UI to send quantity if quantities are enabled.
3. Test a successful COD order, insufficient-stock order, cancellation/restock, shipment update and invoice in a non-production Supabase project.
4. For shipping update, send JSON `{ "provider":"Delhivery", "tracking_number":"TRACK123", "tracking_url":"https://carrier.example/track/TRACK123" }` to the endpoint while logged in as admin.
5. Open `/api/admin/invoices/<order-uuid>` while logged in, then Print → Save as PDF.

## Important limitations before launch
- Shipping carrier integration is manual tracking entry; no carrier API booking/pickup is configured.
- WhatsApp/email credentials and approved WhatsApp templates remain external setup. Existing code sends an admin WhatsApp alert and customer email; customer WhatsApp status messages are not enabled by this phase.
- Push notifications and native Android/iOS builds are not included in this phase.
- COD is deducted from stock at order creation. A cancelled order restores stock. Define an expiry/abandoned-payment policy before enabling online reservations at scale.
- Invoice is a printable order invoice template, not a GST-compliant tax invoice. Add verified seller GSTIN, HSN, tax rates, place-of-supply and CA-reviewed rules before issuing tax invoices.
- Payment webhook verification, idempotency, refund workflow, image storage hardening, rate limiting and full end-to-end testing are still required for production.

# Supabase security and implementation review

Review date: 2026-12-29  
Project: BOZORCHA TJ Supabase project  
Scope: inspected live RLS policies, grants, chat RPCs, storage configuration, and app query usage. Targeted permission hardening was applied directly to the connected database and verified. A versioned migration file still needs to be generated and committed before production release.

## Existing backend

- Public tables include `stores`, `products`, `orders`, `buyer_store_chats`, `buyer_store_messages`, and `order_messages`.
- RLS is enabled on all six inspected tables.
- `product-photos` is a public-read Storage bucket. Authenticated uploads and deletes are scoped to a first folder segment matching the user's UID. The bucket currently allows images up to 5 MiB and JPEG/PNG/WebP only.
- Chat writes use SECURITY DEFINER RPCs `send_bozorcha_message` and `reply_bozorcha_message`. Both require `auth.uid()`, validate message length (1–500 characters), and check participant/store/product ownership. The buyer RPC enforces the 15-message limit per product chat.
- Owner store approval is guarded by `guard_store_status()` and `is_bozorcha_owner_admin()`.
- Current product/store rows include demo/test content; do not present them as verified seller inventory.

## Applied and verified database hardening — 2026-12-29

### Order updates restricted to status only

- Revoked table-level UPDATE and DELETE privileges on `public.orders` from `authenticated`.
- Granted column-level UPDATE only on `orders.status` to `authenticated`.
- Revoked anonymous INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, and TRIGGER privileges on `orders`, `order_messages`, `stores`, and `products`.
- Verification: `authenticated` has no table-level UPDATE on orders; can update `status`; cannot update `buyer_id`. Anonymous users cannot insert/update orders or insert stores/messages or delete products.

### Public read surface reduced

- Revoked table-level SELECT on `stores` and `products` from `anon`.
- Granted anonymous SELECT only on the columns used by the public storefront:
  - Stores: id, name, logo_url, public_slug, address, phone, whatsapp, instagram, telegram, facebook, tiktok, status, created_at.
  - Products: id, store_id, name, price, photo_url, category, description, created_at.
- Anonymous access to store `owner_id` and store/product `lat` coordinates is denied at the column privilege layer.
- Verification queries confirmed that anonymous users cannot SELECT the whole tables or the restricted columns, while public fields such as store/product names remain readable.

These changes were applied directly through Supabase SQL. They are live database changes but are not yet represented by a committed Supabase migration. Do not assume migration history is synchronized.

## Remaining high-priority findings

### High — order creation still trusts client-supplied snapshot fields

The buyer INSERT policy checks that the buyer is the authenticated user and that the store is approved and owned by the supplied seller. It does not yet guarantee that `product_id` belongs to the selected store or that `product_name` and `price` match the current product row.

Next correction: route order creation through a database function that derives seller, store, product name, and price from the selected product row and validates quantity and product/store ownership.

### Medium — order status transitions need validation

Column-level grants now prevent sellers from changing order identity, price, quantity, buyer details, or product snapshots. The seller RLS policy still allows a seller to write any status value accepted by the table CHECK constraint. Add a validated transition function/policy (for example, only allowed forward transitions) before public launch. Buyer cancellation must be limited to status `new` as specified in the project requirements.

### Medium — Storage quota and media lifecycle are not implemented

The current bucket is public-read and has a 5 MiB per-file limit. It does not yet enforce the intended seller quota of 280 images and 20 videos, image compression to 2048 px, 30 MiB video upload limit/720p processing, story daily limit, 24-hour story deletion, or subscription grace-period cleanup. Those require server-side enforcement and a verified cleanup mechanism; UI-only counters are insufficient.

### Medium — duplicate Storage policies

Two pairs of upload/delete policies exist for `product-photos` with equivalent folder-owner predicates. They should be consolidated after checking dependencies and testing upload/delete behavior. Public read is intentional for public product images.

### Medium — leaked-password protection

The Supabase Auth security advisor previously reported leaked-password protection disabled. Enable it in Auth security settings before public launch.

## Public-store privacy model

Public seller contact details and store address are intentionally published on approved store profiles. The anonymous role can no longer read store owner UUIDs or exact latitude/longitude columns. Authenticated table access remains subject to RLS; avoid selecting private fields in application screens unless necessary.

## Current app integration and CI

- Supabase browser/server clients use the publishable key; session refresh is handled by the Next.js proxy.
- Public catalogue/store queries select explicit public fields.
- Chat writes use the validated RPCs; message history is participant-only under RLS.
- Guest cart is stored in an HttpOnly cookie; it is not a payment or order system.
- GitHub Actions run `52474469671` for PR #9 completed successfully on 2026-12-29: dependency install, TypeScript check, ESLint, and production build all passed.
- PR #9 remains Draft and unmerged. No deployment has been performed.

## Not yet verified

Live OAuth/email OTP delivery, browser/device end-to-end flows for buyer/seller/owner/admin/moderator, real order creation, order status transitions, media quotas, background cleanup, and privacy filtering of chat text/documents have not yet been end-to-end tested.

## Release rule

Before production launch, back up the database, generate and commit a versioned migration containing the direct SQL hardening above, test it on a staging database, and run the Supabase security advisor. Do not treat the current direct SQL changes as a substitute for migration history.


## Order workflow implementation — 2026-12-29

The next order workflow has now been implemented in Supabase and the application branch:

- `create_bozorcha_orders(jsonb,text,text)` is a SECURITY DEFINER transaction function. It requires an authenticated buyer, validates the cart size (1–50 distinct items), quantity (1–99), delivery address and phone, verifies each product belongs to an approved store, and derives seller ID, store ID, product name and price from the database. All order rows are inserted in one transaction; any invalid product aborts the complete cart.
- `set_bozorcha_order_status(uuid,text)` is a SECURITY DEFINER function with role-aware transitions. Buyers can cancel only `new` orders or confirm completion after `shipped`; sellers can accept a new order, mark it prepared, then shipped, or cancel while new. Owner/Admin override is based on `current_staff_role()` and not the legacy admin list.
- Direct authenticated INSERT and UPDATE (including the status column) on `orders` are revoked. Authenticated users can execute only the protected RPCs; anonymous users cannot execute either function. Verification returned: direct insert=false, table update=false, status-column update=false, create RPC=true, status RPC=true, anon create RPC=false.
- The cart checkout now captures delivery address and buyer phone, and the order list exposes delivery contact details only in the seller's participant-authorized view. Cash on delivery remains the only payment method; no card or online payment is enabled.
- Versioned migrations were added under `supabase/migrations/`:
  - `20261229074634_secure_order_creation_and_status_workflow.sql`
  - `20261229074748_revoke_direct_order_status_updates.sql`
  - `20261229074848_use_staff_roles_for_order_admin_override.sql`

The migrations were applied to the connected Supabase project and corresponding files committed to the feature branch. The checkout and status workflow still needs end-to-end testing using real buyer and seller accounts; do not treat successful SQL application or CI as proof of a full purchase test.

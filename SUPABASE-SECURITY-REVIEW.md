# Supabase security and implementation review

Review date: 2026-12-27  
Project: existing `bozorchatj` Supabase project  
Scope: read-only inspection. No production database settings, rows, policies, or functions were changed during this review.

## Existing backend found

- Public schema tables include `stores`, `products`, `orders`, `buyer_store_chats`, `buyer_store_messages`, `order_messages`, and `admins`.
- Row Level Security is enabled on the public tables inspected.
- A public `product-photos` Storage bucket exists. It is configured for public reads, with authenticated uploads/deletes scoped to a first path segment matching the user's UID.
- Existing chat RPCs validate the signed-in user, store/product relationship, participant role, message length (500 characters), and the buyer's initial-message limit (15).
- Owner store approval/status RPCs check `is_bozorcha_owner_admin()`.
- Current product and store rows include demo/test content. Do not present those rows as verified real seller inventory.

## Findings requiring attention before public launch

### High — order mutation permissions are broader than the intended workflow

The current `orders` grants include broad UPDATE privileges for authenticated users, and the seller update policy checks that the seller owns the order row but does not restrict the update to the `status` column. No order trigger was found that narrows those changes. A seller may therefore be able to alter other order fields, including buyer, product, quantity, and price, while still satisfying the row policy.

The buyer insert policy also does not, by itself, guarantee that the submitted product belongs to the selected store or that the submitted price matches the current product price.

Recommended correction:
- Revoke broad UPDATE from authenticated users and grant only the status column, or replace direct updates with a validated status-transition RPC.
- Create orders through a database function that derives seller, store, product name, and price from the selected product row; validate quantity and product/store ownership server-side.
- Add proper foreign keys for `orders.store_id` and `orders.product_id` after reconciling their current text data types.

### High — public store rows expose more than public profile fields

The `stores_read` policy permits public reads of approved stores, and the Data API has table-level SELECT access. Selecting only public fields in the current app is good practice, but it does not prevent a direct API client from requesting other readable columns such as `owner_id` and location coordinates.

Recommended correction:
- Expose a restricted public-store view or equivalent controlled query surface.
- Remove public SELECT access to non-public columns such as `owner_id` and precise coordinates unless they are explicitly intended to be public.
- Keep seller contact fields public only where the seller deliberately publishes them.

### Medium — leaked-password protection is disabled

The Supabase Auth advisor reports that leaked-password protection is not enabled. Enable it in the Supabase Auth security settings before launch.

### Medium — duplicate and performance policies/indexes

The advisor reports redundant permissive policies and unindexed foreign keys, plus unused indexes. These are maintenance/performance issues rather than proof of an access-control bypass. Consolidate policies and add indexes after checking query plans and current production usage.

### Review note — SECURITY DEFINER RPCs

The chat and owner-management RPCs are SECURITY DEFINER and executable by authenticated users. Their inspected bodies include explicit `auth.uid()`, participant, or owner-admin checks and set an empty search path. Keep those checks intact and review grants whenever the functions change.

## Current app integration

- Typed browser and server Supabase clients use the publishable key only.
- Session refresh is handled by the Next.js proxy.
- Product catalogue, product detail, approved stores, order history, and participant-only chats read from Supabase.
- Chat writes use the existing checked RPC functions.
- Seller store registration and product photo uploads use the existing public `product-photos` bucket with user-owned folder paths.
- The owner-only admin screen calls the existing owner approval RPCs.
- The guest cart is stored in an HttpOnly cookie; it is not a payment or order system.

## Not yet verified

The first GitHub Actions run stopped at Node setup because npm caching was configured before a lockfile existed. The workflow was corrected to install without the cache, but a fresh CI run has not yet been observed. Typecheck, lint, production build, live OAuth, email OTP delivery, and browser/device behavior must not be described as passed until they have been run.

## Production safety rule

Do not apply the recommended database hardening automatically. Review the proposed migration with the project owner first, back up the database, and test it against the existing RLS policies and seller/admin workflows before applying it to production.

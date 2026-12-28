# BOZORCHA TJ

Next.js + TypeScript marketplace connected to the existing Supabase project bozorchatj.

## Included integrations
- Live catalogue and approved seller stores from Supabase.
- Supabase email OTP sign-in and Google OAuth flow (Google provider credentials still required in Supabase Auth).
- Private profiles and favourites with owner-only RLS.
- Orders and checkout using cash on delivery; shipping address and buyer phone are stored in protected order rows.
- Buyer/seller chat through existing Supabase RPC functions with participant checks and message limits.
- Seller applications with pending approval; only approved stores can publish products.
- Product photo upload to existing product-photos bucket (JPEG/PNG/WebP, 5 MB).
- Five working bottom navigation destinations and all 11 navigation styles; default is 05 Pill Highlight.

## Run locally
1. Copy .env.example to .env.local.
2. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
3. Run npm install, then npm run dev.
4. Open http://localhost:3000.

Never expose a Supabase service-role or secret key in browser code or a NEXT_PUBLIC_ variable.

## Auth setup still required
- Set the Site URL and allowed Redirect URLs in Supabase Auth.
- Google provider callback: https://ylcuaeqrvimwxfzwlepd.supabase.co/auth/v1/callback.
- Enable Google and enter OAuth Client ID and Client Secret.
- For 6-digit email codes, configure the Auth email template to show {{ .Token }} and configure SMTP. Resend was previously selected; its API key and verified sender domain are still required. Do not call email delivery production-ready until an actual email and OTP have been tested.

## External services still requiring credentials
Google Maps, Google AI Studio/Gemini, Firebase Cloud Messaging, Resend SMTP and an online payment provider are not active yet. Keep provider secrets in Vercel/Supabase settings, never in GitHub. The checkout currently offers cash on delivery only; select a supported Tajik payment provider before implementing online payments.

## Data and security
The migration adds profiles, favourites and checkout contact fields without deleting existing stores, products, orders, chats or users. RLS keeps profiles/favourites private; existing policies restrict orders to participants and chats to participants. Seller publishing and store status changes remain owner-admin only. Private chats, documents, credentials and tokens must never be placed in public repository files.

This feature branch is an integration baseline. Provider credentials and deployed buyer/seller testing remain necessary before production release.

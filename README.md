# BOZORCHA TJ — Next.js migration

This branch introduces a Next.js + React + TypeScript foundation while keeping the current marketplace intact.

## Migration strategy

- The existing application is preserved under `public/legacy/`: HTML, CSS, JavaScript, Supabase authentication, catalog, seller workspace, orders/chat UI and owner dashboard.
- The Next.js App Router currently serves the preserved experience through a full-screen compatibility frame at `/`. This is a migration bridge, not the completed React rewrite.
- Migrate one feature at a time into typed React components. Keep the legacy implementation until its replacement has passed functional and mobile tests.
- New Next.js modules should read Supabase URL and publishable key from environment variables. Never commit service-role keys or private secrets.

## Local development

1. Install Node.js 20.9 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set the Supabase URL and publishable key when native Next.js modules begin using Supabase.
4. Run `npm run dev`.
5. Open `http://localhost:3000`.

## Deployment

Deploy this branch using Vercel (or another Node.js host). GitHub Pages does not run the Next.js server runtime. Set environment variables in the hosting dashboard.

## Migration checklist

- [x] Create isolated `nextjs-migration` branch; leave `main` untouched.
- [x] Add Next.js / React / TypeScript project foundation.
- [x] Preserve existing marketplace and owner assets under `public/legacy`.
- [x] Add a compatibility entry point so the existing app remains accessible during migration.
- [ ] Rebuild the approved BOZORCHA design as reusable React components.
- [ ] Move Supabase setup to a typed shared module and environment variables.
- [ ] Migrate email OTP and Google authentication.
- [ ] Migrate catalog, search, filters, product detail and favorites.
- [ ] Migrate seller profile, product publishing and image storage.
- [ ] Migrate orders and private realtime chat.
- [ ] Migrate owner dashboard and server-side role checks.
- [ ] Test RLS policies, mobile layouts, accessibility and production build.
- [ ] Open a pull request and switch production only after approval.

# BOZORCHA TJ

A Tajikistan-focused marketplace built with Next.js App Router, TypeScript, and Supabase.

## Project status

The repository is being rebuilt on the `rebuild/nextjs-supabase` branch. The retained product brief is `BOZORCHA-CORE-SPEC.md`.

## Technology

- Next.js 16.5.3 (App Router)
- React 19.3.1
- TypeScript 7.1.2
- Supabase SSR 0.12.7 and Supabase JS 2.121.0

## Requirements

- Node.js 22 or later
- npm 10 or later

## Local setup

1. Clone the repository and switch to `rebuild/nextjs-supabase`.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Fill in the Supabase project URL and publishable key.
5. Start the development server with `npm run dev`.

## Environment variables

Only the Supabase project URL and publishable key belong in the browser environment. Never put a Supabase service-role key, database password, or other privileged secret in a `NEXT_PUBLIC_*` variable or a committed file.

## Design requirements

The approved BOZORCHA TJ reference screens are the source of truth for the visual identity: Tajik national ornament, green/white/red/gold palette, glossy 3D category icons, product feed, promotional panels, and five working bottom-navigation destinations. Improve polish and usability without replacing the approved composition.

## Quality checks

- `npm run typecheck`
- `npm run lint`
- `npm run build`

Do not claim a check passed unless it has actually been run.

## Supabase authentication setup

1. Copy `.env.example` to `.env.local` and fill in the existing `bozorchatj` project's URL and publishable key.
2. In Supabase Authentication URL Configuration, set the local Site URL and add `http://localhost:3000/auth/callback` to the allowed redirect URLs. Add the production callback URL after choosing a host.
3. To enable Google sign-in, enable Google under Authentication Providers and add the OAuth client credentials in the Supabase dashboard. The provider's callback URL is shown by Supabase.
4. To send a numeric email code, set the relevant Supabase Auth email template to include `{{ .Token }}`. The application calls `signInWithOtp` and verifies the submitted code with `verifyOtp`.

The app does not contain a service-role key. Keep all privileged keys out of GitHub and browser environment variables.

## Main routes

- `/` — marketplace home
- `/catalog` — searchable category and product catalogue
- `/product/[id]` — product detail
- `/stores` and `/stores/[slug]` — approved seller stores and public store profiles
- `/stores/new` — authenticated seller registration with store logo upload
- `/stores/manage` — seller dashboard and product management
- `/chat`, `/chat/[id]` — participant-only conversations
- `/cart` — guest cart stored in an HttpOnly cookie
- `/orders` — authenticated order history
- `/profile`, `/profile/favorites`, `/settings`
- `/dashboard` — Owner/Admin staff management, role limits, metrics and audit log
- `/admin` — Owner store approval; Admins can view pending seller applications

The guest cart and favorites are device/browser-local cookie features. Payment checkout is not enabled yet.


## Staff access model

- One immutable Owner account is resolved against the existing `bozorchatj` Supabase project.
- Owner can appoint up to 3 active Admins and 10 active Moderators.
- Admins can appoint, suspend and remove Moderators only.
- Moderators do not receive access to staff management or credentials.
- Staff assignment uses the registered account email; passwords and Auth secrets are never requested or displayed.
- Database RPCs enforce every role change and limit; the dashboard is not the security boundary.

# BOZORCHA TJ — implementation rules

## Product direction
- Build a professional Tajikistan marketplace, not a generic starter template.
- Follow the approved BOZORCHA TJ reference images: Tajik ornament, national flag accents, green/white/red/gold palette, glossy 3D category icons, promotional panels, and product feed.
- The five bottom navigation destinations are: Асосӣ, Каталог, Фурӯш+Чат, Фармоишҳо, Профил аккаунт.
- The user approved making the experience more polished, but not replacing the recognizable design language or rearranging core elements without approval.

## Approved screen composition
- Green BOZORCHA TJ header with the Tajik flag, notification/settings controls, and a prominent search bar.
- Desktop/tablet: two-column home layout; the left column contains the promotional hero, ten category tiles (five per row), and three-column product cards; the right column contains chat, delivery, and national-ornament promotional panels.
- Mobile: stack the same sections vertically while preserving the five-item bottom navigation.
- Product cards show real Supabase photos when available, a favorite action, price, and a working add-to-cart action.
- Preserve the approved green/white/red/gold palette, glossy rounded tiles, Tajik ornament, and 3D-style category imagery.

## Architecture
- Use Next.js App Router and TypeScript.
- Use separate, directly addressable routes for major screens. Prefer Next.js `Link` for internal navigation.
- Keep reusable UI in `src/components`, shared utilities in `src/lib`, and route screens in `src/app`.
- Use Supabase SSR with cookie-based sessions for server-rendered authenticated pages.

## Security
- Never commit real credentials or private user data.
- Never expose service-role keys to browser code.
- Enable Row Level Security on exposed tables and write ownership-aware policies.
- Enforce authorization on the server/database, not only in the UI.
- Public seller contact information intentionally displayed on a store profile is distinct from private account and chat data.

## Quality
- Every visible navigation item and action must work.
- Keep tap targets comfortable on mobile and ensure readable contrast.
- Use semantic HTML and accessible labels.
- Run typecheck, lint, and production build before declaring a milestone complete.
- Make incremental commits on the rebuild branch; do not force-push or alter main without an explicit request.

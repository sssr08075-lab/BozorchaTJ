# BOZORCHA TJ — Core Project Specification

This file preserves the product requirements for rebuilding BOZORCHA TJ from a clean repository. It is a requirements document, not application source code.

## Product
- Name: BOZORCHA TJ
- Product type: Tajikistan-focused online marketplace.
- Goal: build a distinctive, professional marketplace application/site, not a generic template.
- The next implementation must follow the user's approved visual references exactly. Do not invent a replacement layout or make unapproved design changes.

## Design and UX requirements
- The user supplied three reference/mockup images and identified them as the primary design reference.
- Treat those three images as the source of truth for layout, visual hierarchy, colors, spacing, navigation, and component placement.
- Before implementing uncertain visual details, inspect/confirm against the references; do not substitute an assistant-created approximation.
- Professional, polished visual quality; avoid childish or generic styling.
- Five bottom navigation buttons must be functional and clearly separated.
- Settings placement and the account/profile control should follow the user's latest approved mockup, not assumptions.
- Catalogue, seller/store, chat, account/profile, and other navigation destinations must actually work.
- Product cards must show useful product information; all visible buttons, menus, filters, tabs, and navigation controls must work.
- Seller/store profile should allow a seller to use a store photo/avatar instead of a generic seller icon.

## Marketplace capabilities
- Product catalogue with categories, product details, search/filter/sort as specified by the final design.
- Seller/store profiles and seller product listings.
- Buyer/seller chat.
- Orders and order management.
- User account/profile.
- Support both buyer and seller workflows, with appropriate role-based screens.
- Seller and chat/order workflows should be integrated coherently, not represented by nonfunctional decorative tabs.

## Registration and identity
- Preferred sign-in options discussed: Google sign-in and/or ChatGPT account sign-in, subject to actual provider support and secure implementation.
- Email verification code should be sent to the user's email during registration to verify ownership before activating the account.
- Do not claim verification is implemented unless the full email delivery and verification flow is configured and tested.

## Backend and data
- Supabase integration was requested for backend services and marketplace data.
- Plan data entities for users, seller stores, products, categories, conversations/messages, orders, and favorites as needed.
- Keep credentials, API secrets, service-role keys, passwords, and private tokens out of source files and public Git history. Use environment variables and server-side secret storage.
- Do not place real private user data or personal documents in public repository files.

## Privacy and security — mandatory
- Protect private information and personal documents shared in conversations; prevent accidental disclosure.
- Distinguish intentionally public seller contact details published on a store profile from private chat content and private account data.
- Enforce access controls so users can access only their own private account data, conversations, and documents, while authorized participants can access their shared conversation.
- Validate and authorize all backend operations server-side; do not rely only on hiding UI elements.
- Avoid exposing Supabase service-role keys or other privileged secrets to browser/mobile clients.

## Implementation constraints and workflow
- User commonly works from an Android phone and needs clear, sequential instructions when a manual step is unavoidable.
- User wants a complete, coherent project rather than scattered code snippets.
- Do not make speculative changes. Explain exactly what will be changed before destructive operations.
- Test the actual deployed/site build and verify navigation and interactions before claiming completion.
- Do not deploy a new design until it has been checked against the approved three-image reference.

## Rebuild status
- Previous website and migration attempts were not accepted by the user.
- The current source files are being cleared to make room for a clean rebuild.
- This document is the retained product brief only; it does not mean the new application has been built.


## Confirmed implementation baseline (2026-12-29)
- Interface languages: Tajik and Russian; Tajik is the default.
- Shared application chrome: fixed top bar with category drawer on the left and settings on the right; fixed five-item bottom navigation for Home, Search/Catalog, AI Helper, Cart, and Profile.
- Each destination is a distinct view with its own page composition.
- Internal route changes show a small circular spinner at the top; the spinner rotates while the destination loads and clears after the route changes.
- Seller media quota baseline: 280 images and 20 videos per active seller subscription. Store logo counts as an image; Stories are excluded from this persistent quota. Confirm image/video maximum file sizes and compression settings against the latest media policy before enabling uploads.
- This baseline is for implementation planning; it does not certify that all workflows, backend permissions, or media cleanup jobs are implemented.

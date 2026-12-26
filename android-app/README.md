# Bozorcha Android — Kotlin + Jetpack Compose

Native Android application scaffold for BozorchaTJ. This project is separate from the existing GitHub Pages website.

## Design direction
A complete UI refresh inspired by the NAQSH HOME visual language: warm grey/ivory surfaces, charcoal panels, restrained gold accents, rounded cards, generous spacing and a polished bottom navigation. Bozorcha branding and marketplace content remain.

## Backend
Uses the existing Supabase project and current marketplace tables:
- products
- stores
- orders
- Supabase Auth

The Android app uses the public/publishable Supabase key only. Never put a service-role key in the Android app.

## Open and build
1. Open the `android-app` folder in Android Studio.
2. Use JDK 17 and allow Gradle sync.
3. Run the `app` configuration on an Android device (minimum Android 8 / API 26).
4. GitHub Actions builds a debug APK on pushes to this branch.

## Current implementation
- Native Compose home/catalog screens and category filtering.
- Live product loading from Supabase.
- Product details with seller/store contact information.
- Email/password sign-in and sign-up.
- Store registration and product publishing.
- Buyer/seller order list and order creation.

Realtime chat, image picker/upload, and full moderation/admin workflows still need to be ported before this native version replaces the web version.

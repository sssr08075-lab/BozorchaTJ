# BOZORCHA TJ — Email OTP confirmation setup

The app now uses Supabase Auth email signup OTP verification:
- signUp(email, password, options.data)
- verifyOtp({ email, token, type: "signup" })
- resend({ type: "signup", email })

## Required Supabase Dashboard setup

1. Open Authentication -> Email Templates -> Confirm signup.
2. Change the template to show the 6-digit token, not only a confirmation link.
3. Use this template body:

<h2>Тасдиқи почтаи BOZORCHA TJ</h2>
<p>Рамзи тасдиқи шумо:</p>
<h1>{{ .Token }}</h1>
<p>Ин рамзро дар BOZORCHA ворид кунед. Агар ин дархост аз шумо набошад, паёмро нодида гиред.</p>

4. Save the template. Keep email confirmations enabled in Authentication -> Providers -> Email.
5. Configure SMTP under Project Settings -> Authentication -> SMTP Settings for reliable delivery. Supabase's default mail service is limited and intended for testing.

## Google
Google OAuth remains a separate sign-in method. Users who choose Google are verified by Google's OAuth flow; they do not need this email OTP step.

## Important
The browser app changes do not configure the Supabase project automatically. The email template and SMTP settings must be completed in the Supabase Dashboard.

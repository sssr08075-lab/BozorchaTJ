# BOZORCHA TJ — Owner / Admin / Moderator Access Model

Status: approved requirements draft; implementation and database enforcement are not yet complete.

## Role hierarchy and limits
- Exactly one immutable primary Owner account. Owner is the ultimate authority and cannot be disabled, demoted, deleted, or locked out by Admins or Moderators.
- Up to 3 Admin accounts. Only the Owner can appoint, revoke, or replace Admins. Admins cannot delete, suspend, demote, or modify another Admin, and cannot change the Owner account or transfer ownership.
- Up to 10 Moderator accounts. The Owner may appoint or remove any Moderator. Admins may appoint, assign, suspend, and remove Moderators, within the 10-person cap and subject to audit logging.
- Ordinary buyers and sellers have no administrative privileges.

## Owner — full authority
- Full access to marketplace operations, all stores, sellers, products, orders, reports, moderation queues, settings, security settings, role assignments, audit records, and operational alerts.
- Create, appoint, suspend, restore, and remove Admins and Moderators.
- Set role permissions, moderation policies, prohibited-content rules, retention settings, and notification routing.
- Review and override Admin/Moderator decisions, restore accounts/content where lawful, and revoke sessions.
- Owner actions are always audited. No lower role may alter or erase Owner audit records.

## Admin — operational management
- Review operational dashboards and marketplace reports.
- Appoint, assign, suspend, and remove Moderators; cannot exceed 10 active Moderators.
- Review Moderator queues and decisions; escalate incidents to Owner.
- Manage seller applications, stores, listings, orders, reported content, and operational settings only within explicitly granted permissions.
- Cannot create/delete/modify Owner or Admin identities, change ownership, disable Owner access, edit immutable security controls, erase audit logs, or bypass Owner-only approval.

## Moderator — content and safety operations
- Review seller/store submissions, product photos, videos, Stories, public store contact details, reported chat content, prohibited content, and policy violations.
- Apply only the allowed moderation actions (flag, hide pending review, request correction, issue warning, escalate); permanent deletion, account bans, sensitive-data access, and policy changes require Admin/Owner authorization unless a narrowly scoped emergency rule is approved.
- Moderators do not see passwords, password hashes, authentication secrets, recovery codes, private documents, or unredacted sensitive personal data. Chat moderation uses redaction/minimization and access only to the specific reported conversation necessary for review.
- Cannot manage Admins, appoint other Moderators, change site/security settings, or access unrelated private user records.

## Secret and private-data handling
- Passwords are never readable by Owner, Admin, Moderator, or support staff. Authentication providers store salted password hashes; the application never stores plaintext passwords.
- No role may retrieve service-role keys, API secrets, recovery codes, or session tokens from the UI.
- Public seller contact information intentionally published on a store page is distinct from private account/contact data and private chat content.
- Access to private conversation content must be purpose-limited, logged, and redacted where possible. Attachments/documents must not be broadly browsable by moderators.

## Notification routing
- Critical / high severity: immediate Owner notification and security audit event. Admins may receive a parallel alert for incident response; never route critical security events only to moderators.
- Medium severity: Admin queue and notification; escalate to Owner when unresolved, repeated, security-related, or above configured thresholds.
- Low severity: Moderator queue; Admin gets aggregated summaries; Owner gets a digest or configurable summary.
- Every notification includes event type, severity, actor, target, timestamp, reason, and a secure dashboard link; never include passwords, tokens, or unnecessary private message content.

## Suggested severity examples
- Critical: suspected account takeover, privilege escalation, owner-login change, role hierarchy mutation, mass data export/deletion, storage exposure, service credential leak, RLS/security policy change.
- Medium: seller suspension appeal, repeated prohibited listings, moderator override, suspicious chat pattern, repeated failed seller verification.
- Low: routine listing review, ordinary image/video moderation, simple seller profile correction, low-risk user report.

## Enforcement requirements
- Enforce permissions server-side and in database RLS; hiding buttons in the frontend is not authorization.
- Keep role assignments in trusted server-controlled data (e.g. app_metadata or protected role tables), never user-editable user_metadata.
- Use least privilege, short-lived sessions for privileged actions, re-authentication for Owner security changes, MFA for Owner/Admin where available, and audit every privileged action.
- Protect Owner from lockout with a tested recovery path. Do not implement any backdoor or hard-coded password.
- Enforce role caps transactionally to prevent race conditions.
- Write immutable/append-only audit events; only Owner may view full audit logs, while Admin/Moderator views are scoped.
- Add automated tests for every allow/deny rule, including attempts to change roles, delete Owner/Admin, exceed caps, and access another user's private data.

## Integration prerequisite
The current default branch of this repository contains only the core specification document. The dashboard HTML is in a separate feature branch. The actual marketplace application source and its Supabase schema are not currently present on the default branch, so this model cannot yet be connected to live marketplace data or authenticated roles. Do not claim live integration until the application source is restored/imported and the database policies, server actions, and tests are implemented.

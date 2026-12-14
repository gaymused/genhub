# Cloudflare deployment preparation

The `genhub.fun` and `community.genhub.fun` production hostnames currently use Vercel DNS. The Vercel team is expired and both hostnames return HTTP 402. Keep the existing domain records intact until a Cloudflare deployment passes public routes, database reads, authentication, storage, and LiveKit checks.

This branch prepares a Cloudflare Worker using vinext and Prisma's Cloudflare runtime client with the Neon adapter. Build with `npm ci`, `npm run db:generate`, and `npm run build:vinext`. The Worker configuration names `genhub-migration-preview` in Judith's Cloudflare account. The live preview URL is for evaluation only.

The Worker creates a Prisma/Neon client for each request through `AsyncLocalStorage`. Reusing a module-level client produced Cloudflare cross-request I/O errors under repeated traffic; the request-scoped implementation passed 21 read-only route requests across three rounds on 14 December 2026. This check does not cover authenticated writes or external integrations.

Install these values as encrypted Worker secrets from the existing secure configuration; do not commit them: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `NEXT_PUBLIC_LIVEKIT_URL`, `BLOB_READ_WRITE_TOKEN`, `BLOB_STORE_ID`, and `NEXT_PUBLIC_APP_URL`.

Before moving `genhub.fun`, verify all public pages, a complete sign-in and sign-out cycle for each provider, authenticated project and profile actions, avatar and cover uploads through the existing Blob integration, LiveKit room actions, and scheduled expiry behavior. Confirm the OAuth application callbacks and the old domain's DNS records. Capture a rollback record of every changed DNS entry. A successful GET of a page is insufficient evidence for those authenticated flows.

The existing Vercel cron calls `/api/cron/expire-projects` at `0 0 * * *`. A Cloudflare scheduled trigger must be implemented and verified with an encrypted `CRON_SECRET` at cutover; do not run it beforehand because it updates production project records. The current Vercel environment listing does not contain `CRON_SECRET`, so the original job may already be inoperative. Investigate its production logs and use a distinct secret for the Cloudflare schedule.

The current Vercel CLI session belongs to another account and cannot manage the production domain. The DNS cutover and production README link update remain blocked until domain administration is available. Do not create a replacement Vercel project or change nameservers as a shortcut.

# Cloudflare deployment preparation

The `genhub.fun` and `community.genhub.fun` production hostnames currently use Vercel DNS. The Vercel team is expired and both hostnames return HTTP 402. Keep the existing domain records intact until a Cloudflare deployment passes public routes, database reads, authentication, storage, and LiveKit checks.

This branch prepares a Cloudflare Worker using vinext and Prisma's Cloudflare runtime client with the Neon adapter. Build with `npm ci`, `npm run db:generate`, and `npm run build:vinext`. The Worker configuration names `genhub-migration-preview` in Judith's Cloudflare account. The live preview URL is for evaluation only.

The Worker creates a Prisma/Neon client for each request through `AsyncLocalStorage`. Reusing a module-level client produced Cloudflare cross-request I/O errors under repeated traffic; the request-scoped implementation passed 21 read-only route requests across three rounds on 14 December 2026. This check does not cover authenticated writes or external integrations.

Install these values as encrypted Worker secrets from the existing secure configuration; do not commit them: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `NEXT_PUBLIC_LIVEKIT_URL`, `BLOB_READ_WRITE_TOKEN`, `BLOB_STORE_ID`, and `NEXT_PUBLIC_APP_URL`.

Before moving `genhub.fun`, verify all public pages, a complete sign-in and sign-out cycle for each provider, authenticated project and profile actions, avatar and cover uploads through the existing Blob integration, LiveKit room actions, and scheduled expiry behavior. Confirm the OAuth application callbacks and the old domain's DNS records. Capture a rollback record of every changed DNS entry. A successful GET of a page is insufficient evidence for those authenticated flows.

The existing Vercel cron calls `/api/cron/expire-projects` at `0 0 * * *`. A Cloudflare scheduled trigger must be implemented and verified with an encrypted `CRON_SECRET` at cutover; do not run it beforehand because it updates production project records. The current Vercel environment listing does not contain `CRON_SECRET`, so the original job may already be inoperative. Investigate its production logs and use a distinct secret for the Cloudflare schedule.

The isolated Vercel CLI session belongs to `luch91` and can manage the existing team's DNS. The separate ChatGPT Vercel connector belongs to an unrelated account and must not be used for this domain. Do not create a replacement Vercel project or change nameservers as a shortcut.

## Free hosting path verified on 14 December 2026

The owner authenticated the correct `luch91` Vercel team, which can manage the existing `genhub.fun` DNS even though its deployments are blocked. Judith's Cloudflare Pages account accepted a `genhub-free-gateway` project with a service binding to the Genhub Worker. `https://migration-preview.genhub.fun` is an active Pages custom subdomain. A Vercel CNAME for only `migration-preview` points to `genhub-free-gateway.pages.dev`; HTTPS and public route checks passed. The production apex and `community` records are unchanged. This path avoids the unpaid Cloudflare zone because Pages supports externally managed subdomains.

The `community.genhub.fun` Pages custom-domain entry is also pending, ready for a controlled CNAME cutover after the remaining gates. The apex cannot use this Pages approach without switching nameservers. A separate `gh-pages` branch in this repository publishes a staging page at `https://gaymused.github.io/genhub/`. GitHub Pages can serve an apex with Vercel DNS A records after its custom domain is configured; use it only as a redirect to `community.genhub.fun`, preserving all other DNS records. The `master` branch is unchanged.

The gateway forwards the incoming request host to Auth.js. A normal CSRF-protected POST to `/api/auth/signin/github` and `/api/auth/signin/google` redirects to each provider with `migration-preview.genhub.fun` callback URLs. A direct GET to those provider endpoints returns Auth.js `error=Configuration`; it is not the application's login flow. Full provider sign-in and account persistence have not been verified. Blob storage accepted and deleted a disposable object with the existing token; this confirms write access but not an authenticated upload through the Worker. LiveKit room actions and the cron replacement also remain unverified. Do not cut over production DNS based only on public route checks.

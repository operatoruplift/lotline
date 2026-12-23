> Current contribution implementation and release status: [September 20 contribution release](contribution-release-20260920.md). Earlier dated observations below remain historical.

# Deployment status and history

The current contribution release is tracked in [its deployment and evidence record](contribution-release-20260920.md). All seven Supabase migrations are applied and verified. Production preserves `LOTLINE_EXECUTION_ENABLED=false`, acknowledges `LOTLINE_EXECUTION_VALIDATOR_READY=jupiter-route-v2-raydium-clmm-v1`, and sets `LOTLINE_EXECUTION_PROOF_MIGRATIONS_READY=true`. The source validator has passed actual unsigned mainnet simulation; a server Jupiter key, reviewed restricted-launch participants and authorized settlement proof remain separate gates. Earlier deployment IDs below describe historical releases.

- Production website: https://lotlineonsolana.vercel.app
- Interactive Example: https://lotlineonsolana.vercel.app/app?mode=example
- Demo and pitch: https://lotlineonsolana.vercel.app/demo
- Public source: https://github.com/operatoruplift/lotline
- Vercel project: `lotline`, connected to the public source repository, Next.js framework, Node 22, `npm ci` installation.
- Dedicated Supabase project recorded by the earlier setup: `uemunksopacicpbjubtg`, named Lotline, region `us-east-1`. This release applies additive migrations and readiness configuration; it creates no project and changes no billing. That project has since stopped: see [Accounts off since 11 November 2026](#accounts-off-since-11-november-2026).

The execution journal migration (`20260914090000_execution_journal.sql`) was applied to the linked Supabase project on September 15, 2026 after reconciling its remote migration history. The guest-owner index/quota migration (`20260915090000_guest_execution_owner_index.sql`) and integrity migration (`20260919090000_execution_integrity.sql`) were applied and checked during the September 20 release. The current deployed readiness endpoint returns HTTP 200 with `state: configuration-required`, `enabled: false` and `reconciliationAvailable: true`. Migration readiness is satisfied; new signing remains blocked by the server Jupiter key, restricted-launch participant policy and paused execution flag. Issuer access policy and funded settlement evidence are also outstanding. The [current September 20 hosted check](releases/2026-09-20/contribution-hosted-live.json) verified public routes, 832 catalog assets, holdings, a quote and scaled units without signing. Earlier September 16 observations included HTTP 503 from the readiness endpoint; that status is historical. See [execution readiness](execution.md).

## Accounts off since 11 November 2026

The Supabase project behind accounts, cloud plans, community plans, the purchase journal and the shared request limiter (`uemunksopacicpbjubtg`) stopped on 11 November 2026, and its address no longer resolves. While `NEXT_PUBLIC_SUPABASE_URL` still names it, `lib/supabase/config.ts` treats it as retired:

- Accounts count as not configured and nothing is sent to the project. The account pages, the planner, `/plans`, the privacy policy and the terms say so.
- Purchases stay off, because the journal has nowhere to record them.
- Live reads keep the limiter's spacing and backlog bound inside each server instance (`lib/server/provider-limits.ts`). Several busy instances can together pass a provider's pace, and the provider then refuses. Any other address, or none, still requires the shared limiter on Vercel.

To bring accounts back, create a project, apply every migration in timestamp order, configure Auth as in [accounts](accounts.md), set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` in Vercel, and redeploy. No code change is needed. This repository holds no copy of earlier accounts, saved plans or shared plans.

## Evidence boundaries

| Capability | Evidence class | Record and limit |
| --- | --- | --- |
| Ten-asset plans, exact allocation, exports, local drafts, share consent, PWA | Implemented; verified locally at prior checkpoints | [Integration history](integration-verification.md) and [redesign delivery](redesign-delivery.md); fixture checks do not establish live data |
| Selected homepage/footer/media and real account refraction; SDK/401 repairs | Implemented; verified locally | Redesign checkpoint: 226 unit checks, one opt-in live test skipped, 60 production-browser tests; this is a dated checkpoint, not the current finish-pass total |
| Real issuer/mint checks, public-wallet read, amount-specific Jupiter quote | Historically verified hosted | [September 11 deployed smoke](deployed-live-smoke.json); the original observation used six assets, not the current catalog size |
| Expanded issuer catalog and ten-asset database allowlist | Historically verified | [September 12 catalog record](xstocks-catalog-verification.json) and integration history: 832 verified mints, expanded migration and rolled-back database checks |
| All 832 snapshot assets available in Example | Implemented and verified locally | Original six synthetic rates preserved; extra 826 use generic one-unit-per-100-USDC estimates and zero illustrative holdings; [finish-pass results](stocklana-finish-delivery.md) are recorded separately |
| Real password sign-in, cloud CRUD and cross-owner RLS | Historically verified hosted | [September 11 auth evidence](hosted-auth-verification.json), on the original `lotline-omega.vercel.app` alias; disposable users were deleted, no email sent |
| Public homepage, Example and narrated films | Historically verified hosted; rechecked for this release | September 12 observations remain in [release verification](release-verification.md); current results, including all five films, are in the [contribution release](contribution-release-20260920.md) |
| Contribution planner on the public origin | Deployed and verified | Application release `edbf36a`, deployment `dpl_AZ7Z5q5yL7Qn3hXDTb13soWYsqey`, is READY; [hosted read-only evidence](releases/2026-09-20/contribution-hosted-live.json) verifies routes, 832 assets, zero balances, quote and units. Mainnet purchases remain paused. |
| Public signup/recovery email; authenticated Tokens.xyz context | Externally blocked | Requires verified custom SMTP delivery; separately, approved Tokens API access, credentials and activation terms |
| Downloadable brand kit | Deployed and verified | `/brand-kit` has 19 visual exports, individual same-origin downloads, a full ZIP and a usage guide; production checks passed for the route, ZIP, profile, phone wallpaper, X header, forest background and guide |

## Earlier hosted observation — September 12, 12:51 UTC

At `2026-09-12T12:51:10.145Z`, read-only inspection of `https://lotlineonsolana.vercel.app` returned homepage HTTP 200 with the earlier heading, “A clear plan for your next xStocks contribution.” The page contained zero `data-design="kova"` markers. Its Example had the original three selected assets and three unselected choices (TSLAx, SPYx and QQQx), for six total, although its plan-size control already allowed ten. No browser errors were observed.

The local Example now reuses all 832 reviewed identities. Its extra 826 assets use zero illustrative balances and a generic one-unit-per-100-USDC rate; that expansion is synthetic usability coverage, not new market evidence. The original six examples are preserved.

This observation made **no sign-in, quote request, plan save or transaction**. It establishes current public-page behavior and the deployment difference only. The sanitized workspace artifact is `work/stocklana-finish/hosted-observation.json`, outside the repository. Earlier hosted auth and Live observations remain separate below.

## Environment

The September 11–12 setup records list `SOLANA_RPC_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_AUTH_EMAIL_ENABLED=false`, and server-only `SUPABASE_SECRET_KEY` in Vercel production, preview and development environments. Treat this as configuration history, not a fresh inspection of secret values. Local configuration is in ignored `.env.local`; `.env.example` contains names and placeholders. Never overwrite an existing local environment file or copy server secrets into public variables.

`JUPITER_API_KEY` was absent during the historical successful keyless Vercel smoke. Public Solana mainnet RPC also passed then. Either upstream can throttle or become unavailable. Shared Postgres coordination is required automatically on Vercel and bounds request starts across instances; it does not reserve upstream capacity. The local redesign smoke explicitly disabled shared coordination and therefore did not verify the deployed multi-instance limiter.

Optional Tokens.xyz context remains disabled unless both `TOKENS_XYZ_ENABLED=true` and server-only `TOKENS_XYZ_API_KEY` are configured. Approved `assets:read` access, applicable display terms and key-specific quotas must be established before public activation. Its implementation and missing activation requirements are in [tokens-enrichment.md](tokens-enrichment.md).

## Scheduled retention

`vercel.json` schedules `GET /api/cron/retention` once a day (03:17 UTC). Vercel sends `Authorization: Bearer <CRON_SECRET>` when that variable is set; the route compares it in constant time, answers 401 to anything else and 503 until the secret exists. Each run calls `lotline_prune_guest_execution_runs()` up to ten times (at most 100 stale guest runs each), deletes shared rate-bucket rows older than an hour from `lotline_guest_execution_ip_limits`, and deletes `lotline_execution_daily_limits` rows older than thirty days, all through the service-role client, and reports the counts. The insert trigger `lotline_limit_guest_execution_runs()` cannot be called directly; the counters it keeps are what this prunes. Set `CRON_SECRET` (a long random string) in Vercel with the first deployment that carries the file. `tests/cron-retention.test.ts` covers the 401, the unconfigured 503 and the deletions.

## Supabase

All seven repository migrations are aligned with and applied to the linked Lotline project:

1. `20260911170809_shared_provider_limits.sql`
2. `20260911170815_contribution_plans.sql`
3. `20260912094113_expanded_stock_plans.sql`
4. `20260914090000_execution_journal.sql` (applied September 15, 2026; keep execution disabled until validator and provider gates are reviewed)
5. `20260915090000_guest_execution_owner_index.sql` (applied September 20 local time)
6. `20260919090000_execution_integrity.sql` (applied September 20 local time; per-run attempt locking, immutable transaction identity, unsigned expiry and unresolved-evidence retention)
7. `20260920090000_execution_proof_immutability.sql` (applied September 20 local time; immutable semantic proof and slippage, including rejection of legacy backfill)

The initial hosted checkpoint applied the first two; the September 12 catalog checkpoint records the third. The September 15 deployment applied the additive execution journal and schedule tables after reconciling the remote migration history. Historical database checks verified ownership, grants, invalid input, the 20-plan limit, ten assets and deletion with rolled-back fixtures. Provider-slot SQL was checked separately for spacing and bounded backlog. Its table deliberately has RLS with no browser policy or grant; only the privileged server role reserves slots. Current source supports ten plan assets while request batches remain limited to three. The fifth migration now provides separate guest-owner indexes, quotas and shared HMAC-hashed buckets; the sixth enforces attempt integrity and retention. The seventh protects the new semantic proof against later alteration. Applying these migrations does not establish participant eligibility or real settlement.

`supabase/config.toml` manages the Lotline Auth settings: Site URL, exact production/local callback URLs, minimum password length 12, and required email confirmation. The earlier post-push comparison reported zero managed differences. Preview URLs are not wildcard-allowlisted. Before a future authorized release, verify the actual intended origin and callbacks without replacing unrelated shared-project settings.

The earlier security advisor's informational no-policy notice referred to the deliberately browser-inaccessible quota table; it was not a permission bypass. Those advisor observations are historical, not a fresh security certification.

## Email delivery remains to configure

Existing-account sign-in and hosted password sessions were verified historically. New signup and recovery forms stay gated by `NEXT_PUBLIC_AUTH_EMAIL_ENABLED=false` until real confirmation and password-reset delivery are verified. Configure an authorized custom SMTP provider and verified sending domain; keep email confirmation enabled. The earlier admin-confirmed test users bypassed email delivery only for testing and do not prove public signup works. Do not enable the public flag based on fixtures or provider configuration alone.

Configure the provider under Supabase Authentication → Email → SMTP with its host, port, username, password, From address, and sender name. Keep those credentials out of source control and browser environment variables. Follow the provider's DNS verification requirements, then test confirmation and recovery through the production origin.

## Local preview and future release

Node 22+ and npm are required. For a local preview that cannot reserve production provider slots, use the existing configuration with explicit local overrides:

```sh
npm ci
SUPABASE_SECRET_KEY='' LOTLINE_SHARED_LIMITS=false VERCEL=0 npm run dev -- --port 3111
```

For service-worker verification, run `npm run build` and `npm run start` sequentially under the same local overrides, rather than running a build concurrently with a development server using the same generated files. Open `http://127.0.0.1:3111`. The overrides do not disable public Supabase configuration; intercept auth for fixture tests and do not send actual emails or create accounts as part of a guest smoke.

A future authorized application release must publish the reviewed source, validate required environment variables and migration state, wait for its Vercel build, and recheck that exact deployed version: Example/returning draft/export, real read-only Live, account isolation where authorized, media and public-only offline behavior. The September 14 brand-kit release did not change Supabase, Vercel environment variables, migrations, authentication behavior or video files. See [accounts](accounts.md), [PWA behavior](pwa.md), and [submission preparation](stocklana-submission.md).

References: [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [Auth redirects](https://supabase.com/docs/guides/auth/redirect-urls).

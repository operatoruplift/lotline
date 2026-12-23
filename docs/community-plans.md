# Community plans

> Off on lotline.dev since 11 November 2026: the Supabase project behind it stopped. See [deployment](deployment.md#accounts-off-since-11-november-2026).

Added 28 September 2026 behind `LOTLINE_GALLERY_ENABLED` (off by default). With the flag unset, `/plans`, `/plans/<id>` and `/api/gallery*` answer 404 (the proxy answers before rendering) and no Community link, share control or sheet entry appears. The main browser suite asserts that.

## What members see

- **`/plans`**: a leaderboard of plans members chose to share, ordered by **Most copied** (ranked) or **Newest**, 24 at a time. Each compact row shows the rank, the plan name, "by <display name>" or "by a Lotline member", the copy count, the three largest weights on one line with "+N", a split bar and a **Copy** button. Tapping a row opens the full split in a sheet (a bottom sheet on phones, a side panel on wide screens) with **Copy into my plan** and **Copy link**; the open plan is kept in the URL as `?plan=<id>`, so the view can be reopened.
- **`/plans/<id>`**: the shareable page, with the same detail as the sheet. **Copy link** always copies this address. Link previews carry the plan name and its largest weights only.
- **Copy**: opens the planner's existing shared-plan review dialog with the reader's own draft budget (1,000 USDC when there is none). Nothing changes until they apply it, and nothing is bought. A signed-in member's copy is counted in the background, once per member, never for the author and not for an account created in the last 24 hours (that copy is remembered, so it is not counted later either); a guest's copy opens but is not counted.
- **Share to community**: beside each saved cloud plan, with an optional display name (2–32 letters, numbers, spaces, dots, dashes or underscores, no links). Members can share up to five plans, see each one's copy count, and **Stop sharing** at any time. Deleting the saved plan removes the shared copy.

### Following (copy trading for plans)

- **Copying follows.** Copying a plan also follows it on this device; **Follow updates** in a plan's sheet or page follows without copying. The leaderboard marks followed plans. Follows live in this browser only (up to 12) and are never sent anywhere.
- **Portfolio → Following.** Each followed plan reads "Up to date", or "<author> changed the split on <date>" with every weight that moved, largest first (equal moves keep the author's order). **Review the new split** opens the planner's review dialog with the member's own budget; **Keep my split** accepts the change without applying it; **Stop following** removes it. A plan that stops being shared says so. Nothing in a member's plan changes on its own.
- **Authors update a shared plan** from their saved plans: on a saved plan that isn't shared, **Update a shared plan** points one of their shared plans at this plan's name and split. The link, display name and copy count stay, and the leaderboard and plan pages show "updated <date>".

### Reporting and hiding

Every shared plan can be reported with a short reason, and a plan reported by three different people is hidden until an operator reviews it. Readers can also hide every plan from one author on their own device, with undo. [Community moderation](community-moderation.md) has the details and the operator's SQL.

Public pages never show a budget, an owner identity, an email, a wallet, a balance or anyone's activity. Plans are ranked by copies or recency, never by returns, and the gallery says that percentages are each member's own choice, not advice.

## Data

`supabase/migrations/20260928130000_plan_gallery.sql` adds `lotline_published_plans` (a saved-plan reference, display name, copy count, dates) and `lotline_plan_copies` (one row per member per plan). Row-level security with no policies closes both tables to direct REST access; only these `SECURITY DEFINER` functions touch them:

| Function | Who | What |
| --- | --- | --- |
| `lotline_plan_gallery(sort, limit, offset)` | anyone | Name, display name, split, copy count and share date; at most 48 rows |
| `lotline_published_plan(id)` | anyone | One shared plan, same columns |
| `lotline_publish_plan(plan_id, display_name)` | the saved plan's owner | Share or rename; five per member |
| `lotline_unpublish_plan(plan_id)` | the owner | Stop sharing |
| `lotline_update_published_plan(published_id, plan_id)` | the owner of both | Point a shared plan at another of their saved plans; keeps the id, display name and copy count and sets `split_updated_at` |
| `lotline_record_plan_copy(id)` | signed-in members | Count once per member; never the author or an account under a day old |
| `lotline_my_published_plans()` | signed-in members | Their own shares and counts |
| `lotline_report_plan(id, reason)` | signed-in members | Report a plan once; three reporters hide it (accounts under a day old are stored but not counted) |
| `lotline_report_plan_as_guest(id, reason, reporter)` | the server (service role) | The same for a guest, as a salted hash |
| `lotline_hide_published_plan(id)`, `lotline_unhide_published_plan(id)` | the service role or the owner | Operator moderation |

`supabase/migrations/20261007091000_community_moderation.sql` adds the reports table, the hidden state, the moderation functions and the author key both public views return. Hidden plans leave both views and cannot be copied.

Saved plans cannot be edited. A shared plan changes only when its author points it at another saved plan (`supabase/migrations/20260929150000_plan_gallery_updates.sql`), which sets `split_updated_at`; both public views return it, so a change is never silent.

## Turning it on

1. Apply `20260928130000_plan_gallery.sql`, then `20260929150000_plan_gallery_updates.sql` to the Lotline Supabase project. The second migration provides shared-plan updates and the timestamps used by Following. If crypto plans are enabled, also apply `20260929160000_crypto_plan_mints.sql`.
2. Apply `20261007091000_community_moderation.sql`. Report and Hide plans from this author appear once it is applied.
3. Set `LOTLINE_GALLERY_ENABLED=true` and redeploy. (Public sign-up still depends on `NEXT_PUBLIC_AUTH_EMAIL_ENABLED`; until then only existing accounts can share, while anyone can browse and copy.)

## Tests

`tests/gallery-database.test.ts` runs every migration in isolated PostgreSQL and checks the public columns, owner-only sharing, display-name rules, once-per-member counting, the five-share limit, paging, cascade on delete and closed tables. `tests/gallery.test.ts` covers the shape, the copy basket and every route. `tests/e2e-markets/gallery.spec.ts` covers ranking, ordering, accessibility, the copy flow into the review dialog, the detail and gone pages, and the 320px layout.

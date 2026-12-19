# GitHub Pages deployment and submission

Repository: [AniketMunde/EcoScope](https://github.com/AniketMunde/EcoScope). Application: [EcoScope](https://aniketmunde.github.io/EcoScope/).

Accepted deployed application revision: `456f6896553ff61e36b26e085c6707a5fbda3335`, [successful workflow 50509909476](https://github.com/AniketMunde/EcoScope/actions/runs/50509909476). Public repository follow-up `3f88de3` changed only README status. The Publication Library revision is prepared locally and requires explicit candidate approval before push or deployment.

## Redeploy after approval

1. Use only the isolated public release working copy and its reviewed manifest. Never initialize or upload the private workspace. Check the exact approved commit and clean tree; preserve rollback tags. Do not force-push unrelated history.
2. Use Node 24 and `npm ci --ignore-scripts`, then `npm run check`. The existing lockfile pins dependencies. Relative asset URLs support `/EcoScope/` without changing the repository name in code.
3. Push the approved revision to the existing repository. Settings → Pages must remain **GitHub Actions**. The manual-only `pages.yml` workflow uses `contents: read`, `pages: write` and `id-token: write`; it validates, type-checks, builds, audits and uploads **only `dist/`**.
4. Run **Deploy EcoScope to GitHub Pages** on the approved branch. Verify the successful run's head SHA and returned environment URL. Approve an environment gate only if GitHub requires one.
5. Check anonymous Overview/default entry, Observe, Compare, Context and Sources; all three publication actions and DOI fallbacks; the +0.24/−0.15 comparison; Context Lens; precise Source Notebook and hash reload; mobile layout, assets and private-file 404 probes. Publisher access restrictions are external limitations, not a reason to bypass them.
6. Confirm the README live URL and recorded release status. Keep the approved methodology and source protections intact.

The original published `phase5-rollback-20261219` tag preserves `9ae83c5`. The local `publication-access-rollback-20261219` tag preserves accepted repository head `3f88de3`, whose application source matches deployed `456f689`. The previous successful run remains available. To restore after explicit authorization, publish the local rollback tag if needed and dispatch the existing workflow from that tag; avoid rewriting public history. No rollback operation was performed during this local preparation.

## Official submission — do not send automatically

Verified against the original TASK01 screening PDF:

- To: `jennifer.dsouza@tib.eu`
- CC: `Bewerbung@tib.eu`
- Subject: **EcoAIRE – Screening Task – Ref. 44/2026**
- Body: **only** `https://github.com/AniketMunde/EcoScope`
- Deadline: **31 December 2026, 23:59 CET**.

The candidate must send the submission email. No email has been sent by this work.

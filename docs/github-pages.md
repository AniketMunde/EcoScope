# GitHub Pages deployment preparation

No repository, push or deployment has been performed. The prepared workflow is manual-only (`workflow_dispatch`); it builds a static artifact and uploads **only `dist/`**. It follows the [GitHub Actions Pages workflow](https://github.com/actions/starter-workflows/blob/main/pages/static.yml).

After the candidate explicitly approves publication and resolves the remaining source clearance:

1. Choose the owner and repository name. Create the public repository from the exact reviewed public file set, starting with clean history; do not upload the private workspace or its audit directories.
2. Install Node 24, run `npm ci --ignore-scripts`, `npm run build` and `npm run audit:build`. The lockfile pins dependencies. No repository-name setting or code change is needed because Vite uses relative asset URLs.
3. In repository Settings → Pages, select **GitHub Actions** as the build source. Enable Actions and allow the workflow's `contents: read`, `pages: write` and `id-token: write` permissions. Approve the `github-pages` deployment environment if configured to require approval.
4. On the chosen branch, manually run **Deploy EcoScope to GitHub Pages**. The build job validates the registry, type-checks, builds and audits the output before deployment. Review the environment URL returned by the deploy job.
5. Open that public URL anonymously. Verify `#/observe`, `#/compare`, `#/context` and `#/sources`, then open a source inspector from a comparison and reload its hash deep link. Local production smoke checks do not replace this hosted check.
6. Replace the README's pending Pages section with the verified live URL and commit it. The original task requires a working public app and a public repository with screenshots, references, processed material, AI disclosure and the one-page methodology.
7. Submit only after final candidate approval: email `jennifer.dsouza@tib.eu`, cc `Bewerbung@tib.eu`, subject **EcoAIRE – Screening Task – Ref. 44/2026**. The email body must contain **only the GitHub repository link**. Deadline: **31 December 2026, 23:59 CET**. No submission email has been sent.

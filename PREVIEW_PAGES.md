# GitHub Pages UI preview

This branch is isolated from main and is intended for a public, non-production UI demonstration. It uses hash routing and a repository-relative Vite base. The Supabase client is deliberately non-networked and the case list is empty. Do not input real credentials, evidence, or confidential data. Database-dependent features are intentionally unavailable. Review any bundled static/mock content before publishing.

Repository owner: Settings > Pages > Build and deployment > Source: GitHub Actions. Ensure the github-pages deployment environment permits preview/github-pages. After configuration, push a new commit to this branch to trigger the workflow (or rerun a failed deployment job). Do not merge this branch into main.

Expected project Pages URL: https://pangarsagulangsatriya-prog.github.io/remix-of-case-investigation-hub/#/login

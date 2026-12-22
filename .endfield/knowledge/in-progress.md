# In progress

- Until these notes move somewhere private, commit only technical facts that anyone may read.
- PR #26 merged (3836f50): first production deploy passed with the guard, live assets match a local build.
- Next thread in the repo: load the site a few times straight after a deploy. One `compare` run then showed the phone page unstyled (two reruns matched). Unverified guess: page and stylesheet came from different versions; the SPA fallback would answer a missing hashed asset with HTML and a 200. If it recurs, fix as a bug.
- `main` is not to be branch-protected.
- No open issues or PRs.
- Known, unfixed: one accent colour is just under 3:1 contrast for large text; the page has no `<footer>` landmark.

# Status

**Phase 0 (verify and plan): approved.**

**Phase 1 (skeleton): built and passing locally; not yet pushed or deployed.**

Done: Next.js app, schema migration (all tables for later phases, RLS on), deterministic seed and loader, persona switcher, banner, noindex, light and dark themes, CI workflow. Unit tests 12/12; end-to-end 10/10 (banner, noindex, axe light and dark, 380px, persona switch).

Blocked:
- Supabase: free plan at its two-active-project limit.
- GitHub: the workspace's GitHub token is invalid, so the repo cannot be created from here.
- Vercel deploy waits on the GitHub repo.

Not yet run: Lighthouse (will run against the first preview deploy).

# Showcase plan (issue #12), agreed with Thomas 18 Dec 2026

## Decisions (Thomas)
- Projects, in this order: **Endfield, Finance, AI Dashboard, Darts, Timetree, Topic-Stream**. setlog is dropped. `start` gets an update later (not now).
- Almost all are PRIVATE repos: cards have NO links. No public links for now. A link exists only if an entry has an explicit public URL (none).
- Thomas is happy to name the private projects publicly on the site.
- Don't wait for the aminyan.dev -> uchuu.dev move (uchuudev/issues#1, still open and unplanned).
- Descriptions: one plain sentence per project, edited by Thomas.
- Repo homepage of uchuudev/website set to https://www.uchuu.dev (done 18 Dec). Other repos' stale `*.vercel.app` homepages belong to their own Bots.
- Images: all six Dusk drafts, unchanged, in `/home/thomas/.t3/worktrees/media-lab/studio/gens/showcase-final/inputs/`. Thomas wants them to BLEND into the page background. Dusk can redo AI Dashboard with a darker bottom for ~$0.04 (spending: ask Thomas first).

## Built (PR #23, branch tm/showcase-missions, open, NOT merged, closes #12)
- `src/data/missions.ts` + `src/components/Missions.svelte` and `MissionCard.svelte`; six cards, no links, no animation, 16:9 image, monospace name in accent colour with a thin underline, stacked on mobile, 2-up from `md`. Images in `public/missions/`.
- Blend: oval fade + per-edge fades via CSS mask (a plain linear fade left a faint rectangle at the corners); AI Dashboard has a stronger bottom/right fade set per entry (it dims the constellation on the right).
- Tests: new `tests/missions.test.ts` (order/names/images 1600x900 webp, no github.com/vercel.app/tailnet/IP/localhost links, no animation); total 26 tests. CI and Workers Builds green. Preview: https://900ae1c4-uchuu-website.tomouchuu.workers.dev (commit preview; 200). Screenshots in the PR description (commit 50810be, folder removed by the next commit).
- Thread stats: 2 DeepSeek children, 2 Opus review rounds, 17:05-17:10 UTC 18 Dec.
- Open for Thomas: (1) edit the six descriptions listed in the PR (Finance "quick way to log new payments" and Darts "connected from the browser over Bluetooth" come from the READMEs and are a bit more specific than the hints); (2) approve the new og/meta wording (index.html untouched; proposed "...projects from thomas & friends: Endfield, Finance, AI Dashboard, Darts, Timetree and Topic-Stream." plus a shorter option); (3) the mask look; (4) redo AI Dashboard darker/sharper at the bottom or not.

## Next
- Thomas's decisions -> steer thread mcp:a0402347 (or a small follow-up) to apply description/og edits (and the AI Dashboard redo files if any). Merge #23 only when Thomas says (visible change). After merge: remove the worktree `/home/thomas/.t3/worktrees/uchuu-website/tm-showcase-missions-2f8f955d13970250` and local branch, pull main, verify the live site, close issue #12 if not auto-closed, update overview/how-it-is-built/in-progress and delete this note.

# Showcase plan (issue #12), agreed with Thomas 18 Dec 2026

## Decisions (Thomas)
- Projects, in this order: **Endfield, Finance, AI Dashboard, Darts, Timetree, Topic-Stream**. setlog is dropped. `start` gets an update later (not now).
- Almost all are PRIVATE repos: cards have NO links. No public links for now (not `start`, not tomo.uchuu.dev). A link exists only if an entry has an explicit public URL (none to start with).
- Thomas is happy to name the private projects publicly on the site.
- Don't wait for the aminyan.dev -> uchuu.dev move (uchuudev/issues#1, still open and unplanned).
- Descriptions: one plain sentence per project, drafted by the thread from the repos/notes (no invented facts), edited by Thomas. Known repo descriptions: topic-stream "Gather the context and topics of a currently running livestream"; others empty. Timetree = TimeTree calendar -> ICS (timetree-to-ics).
- Repo homepage of uchuudev/website was set to https://www.uchuu.dev (done 18 Dec). Other repos' homepages (setlog, timetree, busy-calendar: stale `*.vercel.app`) belong to their own Bots.
- Images: Thomas picked ALL SIX Dusk drafts as they are (18 Dec). Upscaled from 1024px; no redos unless they look soft. Thomas wants them to BLEND into the page background. Dusk delivered the six 1600x900 webp files (endfield, finance, ai-dashboard, darts, timetree, topic-stream) in `/home/thomas/.t3/worktrees/media-lab/studio/gens/showcase-final/inputs/`. Edge notes from Dusk: five have darker, more saturated indigo/violet edges than #1a1a2e (a soft fade hides them); AI Dashboard has a lighter mid-navy lower third (~#2a3a66) and a faint right-side glow, so it needs a stronger bottom/right fade. Dusk can redo AI Dashboard with a darker bottom for ~$0.04 (spending: ask Thomas first).

## Design
- Data file `src/data/missions.ts` (typed: name, one-line description, image, optional public link, accent colour, optional edge-fade strength); page renders from it, prerendered like the rest.
- Replaces the "Missions: Coming Soon" text in `src/App.svelte` (section `max-w-screen-md mx-auto p-4`, ~736px usable). A card per mission: 16:9 image on top, name in monospace, short description. Stacked on mobile, 2-up from `md`. No "Coming Soon" card. Keep the look: gradient #1a1a2e -> #0f0f1a, stone-50 text, one planet accent per card (#facc15 / #7c3aed / #4ade80 / #38bdf8).
- Blending: cards have no border or background; the image edges dissolve into the page with a CSS `mask-image`, because the page is a vertical gradient with a starfield and a hard-edged image would show as a box. Check on the preview at the top and bottom of the page.
- Images in `public/missions/`, `<img>` with alt text, `loading="lazy"`, width/height set.
- Tests: build-output test checks the six missions render in order and that no link points at a private repo, tailnet URL or `*.vercel.app`; images exist at 1600x900.
- `index.html` og description still says "Missions coming soon": the PR proposes new wording, Thomas approves it, then change.
- PR `Closes uchuudev/website#12`, with preview screenshots; visible change: NOT merged until Thomas looks.

## Status (18 Dec)
- IMPLEMENTATION THREAD RUNNING: mcp:a0402347-36da-46a4-8d32-d2831e16f002, branch `tm/showcase-missions`, Opus medium + DeepSeek swarm, worktree from origin/main. Expect a PR closing #12.
- When it reports: tell Thomas the PR link, preview link, the six card sentences to edit, the proposed og wording, and whether the AI Dashboard blend looks right (else redo with Dusk). Merge only when Thomas says. After merge: clean up the worktree, pull main, verify the live site, update overview/how-it-is-built (missions section, data file, tests) and close this note.

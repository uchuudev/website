# Showcase plan (issue #12), agreed with Thomas 18 Dec 2026

## Decisions (Thomas)
- Projects, in this order: **Endfield, Finance, AI Dashboard, Darts, Timetree, Topic-Stream**. setlog is dropped. `start` gets an update later (not now).
- Almost all are PRIVATE repos: cards have NO links. No public links for now (not `start`, not tomo.uchuu.dev). A link exists only if an entry has an explicit public URL (none to start with).
- Thomas is happy to name the private projects publicly on the site.
- Don't wait for the aminyan.dev -> uchuu.dev move (uchuudev/issues#1, still open and unplanned).
- Descriptions: one plain sentence per project, drafted by the thread from the repos/notes (no invented facts), edited by Thomas. Known repo descriptions: topic-stream "Gather the context and topics of a currently running livestream"; others empty. Timetree = TimeTree calendar -> ICS (timetree-to-ics).
- Repo homepage of uchuudev/website was the stale `www.uchuu.io`: Thomas said move it to uchuu.dev (thread mcp:b9690d26 sets it to https://www.uchuu.dev). Other repos' homepages (setlog, timetree, busy-calendar: `*.vercel.app`) are stale too; belong to Saria/Podenco/calendar, not mine.

## Design
- Data file `src/data/missions.ts` (typed: name, one-line description, image, optional public link, status); page renders from it, prerendered like the rest.
- Replaces the "Missions: Coming Soon" text in `src/App.svelte` (section `max-w-screen-md mx-auto p-4`, ~736px usable). A card per mission: 16:9 image on top, name in monospace, short description. Stacked on mobile, 2-up on wider screens. Keep the look: gradient #1a1a2e -> #0f0f1a, stone-50 text, one planet accent per card (#facc15 / #7c3aed / #4ade80 / #38bdf8). No "Coming Soon" card.
- Images: Dusk's text-free 1600x900 webp in `public/missions/`, `<img>` with alt text, `loading="lazy"`, width/height set (no layout shift).
- Tests: build-output test checks every mission is rendered in the built page and that no link points at a private repo, a tailnet URL or `*.vercel.app`; the page works with reduced motion (nothing animated in cards).
- Update og/description text ("Missions coming soon") in `index.html` once the section is live; ask Thomas for wording.

## Status
- Images: Dusk was asked (m68551) to re-show the 5 drafts and make a Timetree one; WAITING on Thomas's picks, then Dusk sends files + project per file.
- Next: when picks arrive, launch an implementation thread (Opus medium + DeepSeek swarm, worktree from origin/main, Blacksmith runner rule, PR with preview screenshots, NOT merged until Thomas looks: visible change).

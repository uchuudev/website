# Showcase plan (issue #12), agreed with Thomas 18 Dec 2026

## Decisions (Thomas)
- Projects, in this order: **Endfield, Finance, AI Dashboard, Darts, Timetree, Topic-Stream**. setlog is dropped. `start` gets an update later (not now).
- Almost all are PRIVATE repos: cards have NO links. No public links for now (not `start`, not tomo.uchuu.dev). A link exists only if an entry has an explicit public URL (none to start with).
- Thomas is happy to name the private projects publicly on the site.
- Don't wait for the aminyan.dev -> uchuu.dev move (uchuudev/issues#1, still open and unplanned).
- Descriptions: one plain sentence per project, drafted by the thread from the repos/notes (no invented facts), edited by Thomas. Known repo descriptions: topic-stream "Gather the context and topics of a currently running livestream"; others empty. Timetree = TimeTree calendar -> ICS (timetree-to-ics).
- Repo homepage of uchuudev/website was set to https://www.uchuu.dev (done 18 Dec). Other repos' homepages (setlog, timetree, busy-calendar: stale `*.vercel.app`) belong to their own Bots.
- Images: Thomas picked ALL SIX Dusk drafts as they are (18 Dec): Endfield media_025669ad481b95e5 (station, purple/blue orbs), Finance media_6ba7aee9a595d93d (green piggy-bank planet), AI Dashboard media_31361e7c27fdb71c (dome craft, glowing screen), Darts media_50ec37a4565b5c50 (dartboard planet, yellow dart), Timetree media_3b5ebe0edd406b70 (ringed sky-blue planet, clock ticks), Topic-Stream media_219ac34d9a292596 (purple comet with speech bubbles). Upscaled from 1024px; no redos unless they look soft. Thomas wants them to BLEND into the page background.

## Design
- Data file `src/data/missions.ts` (typed: name, one-line description, image, optional public link, status); page renders from it, prerendered like the rest.
- Replaces the "Missions: Coming Soon" text in `src/App.svelte` (section `max-w-screen-md mx-auto p-4`, ~736px usable). A card per mission: 16:9 image on top, name in monospace, short description. Stacked on mobile, 2-up on wider screens. No "Coming Soon" card. Keep the look: gradient #1a1a2e -> #0f0f1a, stone-50 text, one planet accent per card (#facc15 / #7c3aed / #4ade80 / #38bdf8).
- Blending: cards have no border or background; the image edges dissolve into the page with a CSS `mask-image` (linear/radial gradient fade to transparent on the edges), because the page is a vertical gradient with a starfield and a hard-edged image would show as a box. Check on the preview at the top and bottom of the page.
- Images: Dusk's text-free 1600x900 webp in `public/missions/` (endfield, finance, ai-dashboard, darts, timetree, topic-stream .webp), `<img>` with alt text, `loading="lazy"`, width/height set (no layout shift).
- Tests: build-output test checks every mission is rendered in the built page and that no link points at a private repo, a tailnet URL or `*.vercel.app`; nothing animated in cards (reduced motion).
- Update og/description text ("Missions coming soon") in `index.html` once the section is live; ask Thomas for wording.
- PR `Closes uchuudev/website#12`, with preview screenshots (mobile and desktop); visible change: NOT merged until Thomas looks.

## Status
- Dusk asked (m68627) to hand over the six files (endfield.webp ... topic-stream.webp, 1600x900) with paths on miina and to flag any with a non-navy border; WAITING on that. The Timetree draft had to be copied from the Pi store into the studio first.
- Next: launch the implementation thread (Opus medium + DeepSeek swarm, worktree from origin/main, Blacksmith runner rule) once the files exist.

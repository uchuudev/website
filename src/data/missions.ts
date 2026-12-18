// Projects shown in the Missions section of the landing page, in display order.
// Most of these repos are private: give a mission an `href` only when it points at a
// public page. Never link a private repo, a tailnet URL or a `*.vercel.app` address.

export type MissionAccent = "#facc15" | "#7c3aed" | "#4ade80" | "#38bdf8";

/** How the image dissolves into the page. All values are percentages. */
export interface MissionEdgeFade {
  /** Where the elliptical vignette starts fading, from the centre (100 = at the edge midpoints). */
  vignette: number;
  /** How far each edge fades, as a percentage of the image's width or height. */
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface Mission {
  /** Stable id, also the image file name. */
  id: string;
  name: string;
  /** One plain sentence. */
  description: string;
  image: {
    src: string;
    alt: string;
  };
  /** Public URL only. Leave unset for private projects. */
  href?: string;
  accent: MissionAccent;
  /** Overrides for the default edge fade, for images whose edges are lighter than the page. */
  edgeFade?: Partial<MissionEdgeFade>;
}

export const DEFAULT_EDGE_FADE: MissionEdgeFade = { vignette: 55, top: 12, right: 12, bottom: 12, left: 12 };

export const MISSION_IMAGE_WIDTH = 1600;
export const MISSION_IMAGE_HEIGHT = 900;

export const missions: Mission[] = [
  {
    id: "endfield",
    name: "Endfield",
    description: "Thomas's always-on personal assistant, which coordinates his coding bots.",
    image: {
      src: "/missions/endfield.webp",
      alt: "A small space station linked to glowing purple and blue orbs on dashed orbits.",
    },
    accent: "#7c3aed",
  },
  {
    id: "finance",
    name: "Finance",
    description: "A personal finance dashboard, with a quick way to log new payments.",
    image: {
      src: "/missions/finance.webp",
      alt: "A green piggy-bank planet circled by green and gold coins on dashed orbits.",
    },
    accent: "#4ade80",
  },
  {
    id: "ai-dashboard",
    name: "AI Dashboard",
    description: "A dashboard of how much of each AI subscription is used, and by which app.",
    image: {
      src: "/missions/ai-dashboard.webp",
      alt: "A domed spacecraft with a glowing screen of charts, beside a small constellation.",
    },
    accent: "#38bdf8",
    edgeFade: { vignette: 45, right: 30, bottom: 35 },
  },
  {
    id: "darts",
    name: "Darts",
    description: "A scoring app for a DARTSLIVE home board, connected from the browser over Bluetooth.",
    image: {
      src: "/missions/darts.webp",
      alt: "A dartboard planet with a yellow dart in the bull, crossed by dashed orbits.",
    },
    accent: "#facc15",
  },
  {
    id: "timetree",
    name: "Timetree",
    description: "Turns a public TimeTree calendar into a read-only calendar subscription (ICS).",
    image: {
      src: "/missions/timetree.webp",
      alt: "A sky-blue ringed planet with three moons on dashed orbits marked like a clock face.",
    },
    accent: "#38bdf8",
  },
  {
    id: "topic-stream",
    name: "Topic-Stream",
    description: "Follows a livestream's chat and keeps a running summary of what is being talked about.",
    image: {
      src: "/missions/topic-stream.webp",
      alt: "A purple comet with a tail of speech bubbles.",
    },
    accent: "#7c3aed",
  },
];

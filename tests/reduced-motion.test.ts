import { afterEach, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Window } from "happy-dom";

// Runs the built page and its script in a simulated browser with a clock the test controls, and looks at
// whether anything in the sky moves. Reads the last `vite build`, like build-output.test.ts.
// It does not cover CSS animations and transitions: the simulated browser doesn't run them, so check those by eye.
const CLIENT = join(import.meta.dir, "..", ".cloudflare", "output", "v1", "workers", "default", "assets");
const html = readFileSync(join(CLIENT, "index.html"), "utf8");
const scripts = readdirSync(join(CLIENT, "assets")).filter(name => name.endsWith(".js"));
const script = scripts.map(name => readFileSync(join(CLIENT, "assets", name), "utf8")).join("\n");

type Frame = (time: number) => void;

let window: Window;
let now: number;
let frames: Map<number, Frame>;
let timers: Map<number, { at: number; run: () => void; every?: number }>;
let headingSize: number;
let resizeObservers: Set<() => void>;
let motionQuery: { matches: boolean; listeners: Set<(event: { matches: boolean }) => void> };

async function loadPage(reduce: boolean) {
  now = 0;
  frames = new Map();
  timers = new Map();
  headingSize = 300;
  resizeObservers = new Set();
  motionQuery = { matches: reduce, listeners: new Set() };
  let id = 0;

  window = new Window({
    url: "https://www.uchuu.dev/",
    width: 1280,
    height: 800,
    settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true },
  });
  // The simulated browser has no layout, and the planets wait for the heading to have a size.
  Object.defineProperty(window.HTMLElement.prototype, "clientWidth", { get: () => headingSize });
  Object.defineProperty(window.HTMLElement.prototype, "clientHeight", { get: () => headingSize / 2 });
  Object.assign(window, {
    matchMedia: (query: string) => ({
      get matches() {
        return query === "(prefers-reduced-motion: reduce)" && motionQuery.matches;
      },
      addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => motionQuery.listeners.add(listener),
      removeEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => motionQuery.listeners.delete(listener),
    }),
    requestAnimationFrame: (run: Frame) => (frames.set(++id, run), id),
    cancelAnimationFrame: (frame: number) => frames.delete(frame),
    setTimeout: (run: () => void, delay = 0) => (timers.set(++id, { at: now + delay, run }), id),
    clearTimeout: (timer: number) => timers.delete(timer),
    setInterval: (run: () => void, delay = 0) => (timers.set(++id, { at: now + delay, run, every: delay }), id),
    clearInterval: (timer: number) => timers.delete(timer),
    performance: { now: () => now },
    ResizeObserver: class {
      targets = new Set<unknown>();
      constructor(callback: (entries: { target: unknown }[]) => void) {
        resizeObservers.add(() => callback([...this.targets].map(target => ({ target }))));
      }
      observe(target: unknown) {
        this.targets.add(target);
      }
      unobserve(target: unknown) {
        this.targets.delete(target);
      }
    },
  });
  window.document.write(html.replace(/<script type="module"[^>]*><\/script>/, ""));
  window.eval(`(() => {${script}\n})()`);
  await Bun.sleep(0); // Svelte mounts in a microtask.
}

function passTime(milliseconds: number) {
  for (const end = now + milliseconds; now < end; ) {
    now += 50;
    for (const [id, timer] of [...timers]) {
      if (timer.at > now || !timers.has(id)) continue;
      if (timer.every === undefined) timers.delete(id);
      else timer.at = now + timer.every;
      timer.run();
    }
    for (const [id, run] of [...frames]) if (frames.delete(id)) run(now);
  }
}

// Everything drawn in the sky and the orbits, positions and opacities included.
const drawing = () => [...window.document.querySelectorAll("svg")].map(svg => svg.innerHTML).join("\n");
const planets = () => [...window.document.querySelectorAll(".planet")].map(planet => planet.getAttribute("transform"));
const stars = () => [...window.document.querySelectorAll(".star circle:first-child")].map(star => star.getAttribute("opacity"));

function expectStill() {
  expect(planets()).toHaveLength(4);
  expect(stars()).toHaveLength(120);
  // Shooting stars are rare and random, so also check that nothing is waiting to start one.
  expect(timers.size).toBe(0);
  const before = drawing();
  passTime(1000);
  expect(drawing()).toBe(before);
}

function expectMoving() {
  const before = { planets: planets(), stars: stars() };
  passTime(1000);
  expect(planets()).toHaveLength(4);
  expect(stars()).toHaveLength(120);
  planets().forEach((planet, i) => expect(planet).not.toBe(before.planets[i]));
  expect(stars()).not.toEqual(before.stars);
}

function setReducedMotion(matches: boolean) {
  motionQuery.matches = matches;
  for (const listener of motionQuery.listeners) listener({ matches });
  passTime(50);
}

afterEach(() => window.happyDOM.close());

test("with reduced motion, the stars and planets are drawn and stay still", async () => {
  await loadPage(true);
  expectStill();
});

test("without it they move, and changing the setting stops and restarts them", async () => {
  await loadPage(false);
  passTime(50);
  expectMoving();
  setReducedMotion(true);
  expectStill();
  setReducedMotion(false);
  expectMoving();
});

test("the orbits follow the heading when its size changes after load", async () => {
  await loadPage(true);
  const orbits = () => [...window.document.querySelectorAll(".orbit")].map(orbit => Number(orbit.getAttribute("r")));
  const position = () => window.document.querySelector(".orbit")!.closest("svg")!.getAttribute("style");
  expect(orbits()).toEqual([180, 220, 260, 300]);
  expect(position()).toContain("left: -250px; top: -225px");

  headingSize = 500;
  for (const notify of resizeObservers) notify();
  await Bun.sleep(0); // Svelte updates in a microtask.
  expect(orbits()).toEqual([280, 320, 360, 400]);
  expect(position()).toContain("left: -150px; top: -175px");
  expectStill();
});

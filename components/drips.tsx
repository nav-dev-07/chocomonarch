"use client";
import { useEffect, useRef } from "react";

/**
 * Chocolate running over the edge from the section above.
 *
 * Every drip has its own width, lean, length and pace. Scrolling the edge into view lets
 * them run; they trail just behind the scroll like something thick, never climb back up while
 * on screen, and now and then a drop lets go.
 */

type Drip = { x: number; joinY: number; neck: number; bulb: number; reach: number; lean: number; start: number; pace: number };

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const f = (n: number) => n.toFixed(1);

function makeDrips(seed: number): Drip[] {
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const drips: Drip[] = [];
  let x = 0;
  while (x < 2700) {
    // A few heavy runs, more middling ones, and small beads that barely get going
    const kind = rnd();
    const big = kind > 0.72;
    const bead = kind < 0.34;
    const bulb = big ? 13 + rnd() * 7 : bead ? 6 + rnd() * 5 : 8 + rnd() * 6;
    // Always leave room for the chocolate to web between neighbours
    x += drips.length ? (drips[drips.length - 1].bulb + bulb) * 1.15 + 16 + rnd() ** 1.7 * 120 : 14 + rnd() * 30;
    drips.push({
      x,
      joinY: 9 + rnd() * 19,
      neck: bulb * (0.42 + rnd() * 0.28),
      bulb,
      reach: big ? 0.72 + rnd() * 0.28 : bead ? 0.1 + rnd() * 0.16 : 0.3 + rnd() * 0.36,
      lean: (rnd() - 0.5) * 0.07,
      start: rnd() * 0.2,
      pace: big ? 0.5 + rnd() * 0.2 : 0.35 + rnd() * 0.3,
    });
  }
  return drips;
}

/** Lets go at once, then slows as it thins. */
const run = (t: number) => 1 - (1 - t) ** 2.1;

type Tip = { x: number; y: number; r: number; done: boolean };

/** `most` is the longest run; `floor(x, r)` is how far down a drop of radius r may hang at x. */
function draw(drips: Drip[], p: number, most: number, floor: (x: number, r: number) => number = () => Infinity) {
  let edge = `M-20 -4V16`;
  let shine = "";
  let px = -20;
  let py = 16;
  const tips: Tip[] = [];
  drips.forEach((d, k) => {
    const t = run(clamp((p - d.start) / d.pace));
    const next = drips[k + 1];
    const endX = next ? (d.x + d.bulb * 1.15 + next.x - next.bulb * 1.15) / 2 : d.x + 60;
    const endY = next ? next.joinY : 16;
    const top = (py + endY) / 2;
    const space = floor(d.x, d.bulb) - top;
    const r = Math.max(3, Math.min(mix(d.bulb * 1.15, d.bulb, t), space / 2.3));
    const len = mix(Math.min(5, d.reach * most), Math.max(0, Math.min(d.reach * most, space - r * 2)), t);
    const y = top + len + r;
    const tx = d.x + d.lean * len;
    // The neck only thins once the drip has run far enough to pull it out
    const thin = clamp((len - 16) / 70);
    const n = mix(r, d.neck, thin);
    const ny = top + len * 0.56;
    const nx = mix(d.x, tx, 0.5);
    edge +=
      `C${f(mix(px, nx - n, 0.6))} ${f(py)} ${f(nx - n)} ${f(top)} ${f(nx - n)} ${f(ny)}` +
      `C${f(nx - n)} ${f(mix(ny, y, 0.45))} ${f(tx - r)} ${f(y - r * 1.35)} ${f(tx - r)} ${f(y)}` +
      `C${f(tx - r)} ${f(y + r * 1.32)} ${f(tx + r)} ${f(y + r * 1.32)} ${f(tx + r)} ${f(y)}` +
      `C${f(tx + r)} ${f(y - r * 1.35)} ${f(nx + n)} ${f(mix(ny, y, 0.45))} ${f(nx + n)} ${f(ny)}` +
      `C${f(nx + n)} ${f(top)} ${f(mix(endX, nx + n, 0.6))} ${f(endY)} ${f(endX)} ${f(endY)}`;
    if (len > 26) shine += `M${f(tx - r * 0.5)} ${f(y - r * 0.75)}Q${f(tx - r * 0.68)} ${f(y)} ${f(tx - r * 0.38)} ${f(y + r * 0.42)}`;
    tips.push({ x: tx, y: y + r, r, done: t > 0.85 && len > 45 });
    px = endX;
    py = endY;
  });
  return { edge: `${edge}V-4Z`, shine, tips };
}

const DROPS = 3;

export function Drips({ from = "ground", seed = 7 }: { from?: "ground" | "field" | "band" | "raised"; seed?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const still = draw(makeDrips(seed), 1, 120);

  useEffect(() => {
    const svg = ref.current!;
    const [edge, shine] = svg.querySelectorAll("path");
    const drops = [...svg.querySelectorAll("ellipse")].map((el) => ({ el, x: 0, y: 0, v: 0, r: 0, fell: 0, live: false }));
    const drips = makeDrips(seed);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown = calm ? 1 : 0;
    let goal = shown;
    let raf = 0;
    let before = 0;
    let lastY = scrollY;
    let travelled = 0;
    let turn = seed;
    let tips: Tip[] = [];

    // Every section gets the same long runs; only a drip that would touch the words holds back
    const section = svg.closest("section, footer") ?? svg.parentElement!.nextElementSibling;
    let words: { left: number; right: number; top: number }[] = [];
    const floor = (x: number, r: number) =>
      words.reduce((low, w) => (x + r + 8 > w.left && x - r - 8 < w.right ? Math.min(low, w.top - 10) : low), Infinity);
    const measure = () => {
      const base = svg.getBoundingClientRect().top;
      words = [...(section?.querySelectorAll("h1, h2, .lead, .button, .jar, .foot-line, .foot-crown") ?? [])].map((el) => {
        // The words themselves, not the full width of their line
        const range = document.createRange();
        range.selectNodeContents(el);
        const box = (el.matches("h1, h2, .lead, .foot-line") ? range : el).getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top - base };
      });
      paint();
    };
    const paint = () => {
      const d = draw(drips, shown, Math.min(190, innerHeight * 0.21), floor);
      edge.setAttribute("d", d.edge);
      shine.setAttribute("d", d.shine);
      tips = d.tips;
    };
    const frame = (now: number) => {
      const dt = Math.min((now - before) / 1000, 0.04);
      before = now;
      shown += (goal - shown) * (1 - Math.exp(-dt * 7));
      if (goal - shown < 0.002) shown = goal;
      paint();
      let falling = false;
      for (const o of drops) {
        if (!o.live) continue;
        o.v += 900 * dt;
        o.y += o.v * dt;
        o.fell += o.v * dt;
        const s = clamp(1 - (o.fell - 170) / 120);
        o.live = s > 0;
        falling ||= o.live;
        const stretch = 1 + Math.min(0.7, o.v / 900);
        o.el.setAttribute("cx", f(o.x));
        o.el.setAttribute("cy", f(o.y));
        o.el.setAttribute("rx", f((o.r * s) / Math.sqrt(stretch)));
        o.el.setAttribute("ry", f(o.r * s * stretch));
      }
      raf = shown !== goal || falling ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => {
      if (raf) return;
      before = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const letGo = () => {
      const ready = tips.filter((t) => t.done && t.x < innerWidth);
      const free = drops.find((o) => !o.live);
      if (!ready.length || !free) return;
      const t = ready[(turn = (turn * 5 + 3) % 997) % ready.length];
      Object.assign(free, { x: t.x, y: t.y - 2, v: 30, r: t.r * 0.42, fell: 0, live: true });
    };
    const onScroll = () => {
      const top = svg.getBoundingClientRect().top;
      const moved = Math.abs(scrollY - lastY);
      lastY = scrollY;
      if (top > innerHeight) {
        // Out of sight below: ready to run again
        shown = goal = 0;
        measure();
        return;
      }
      if (top < -400) return;
      goal = Math.max(goal, clamp(0.12 + (innerHeight - top) / (innerHeight * 0.62)));
      travelled += moved;
      if (travelled > 210) {
        travelled = 0;
        letGo();
      }
      wake();
    };

    measure();
    document.fonts.ready.then(measure);
    if (calm) {
      addEventListener("resize", measure);
      return () => removeEventListener("resize", measure);
    }
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", measure);
    };
  }, [seed]);

  return (
    <svg ref={ref} className="drips" data-from={from} aria-hidden="true">
      <path d={still.edge} />
      <path className="drips-shine" d={still.shine} />
      {Array.from({ length: DROPS }, (_, k) => (
        <ellipse key={k} />
      ))}
    </svg>
  );
}

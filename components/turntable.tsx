"use client";
import { useEffect, useRef, useState } from "react";
import { itemsById, priceText } from "@/lib/menu";
import { AddButton } from "./list";
import { Photo } from "./photo";
import "./turntable.css";

const dishes = [
  "waffle-monarch",
  "strawberry-milk-shake",
  "crepe-monarch",
  "ice-cream-bowl",
  "choco-lava",
  "monster-milk-shake",
  "monarch-pancake",
  "crepe-strawberry",
].map((id) => itemsById.get(id)!);
const N = dishes.length;
const STEP = (Math.PI * 2) / N;

/** A turning platter. Spin it, and whichever dish comes round to the front is the one on offer. */
export function Turntable() {
  const ring = useRef<HTMLDivElement>(null);
  const goal = useRef(0);
  const [front, setFront] = useState(0);

  useEffect(() => {
    const el = ring.current!;
    const plates = [...el.querySelectorAll<HTMLElement>(".tt-dish")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let turn = 0; // in dishes, so 1 brings the next one round
    let raf = 0;
    let shown = -1;
    let rest = performance.now();
    let held: { x: number; from: number; id: number } | null = null;

    const place = () => {
      plates.forEach((p, k) => {
        const a = (k - turn) * STEP;
        const z = Math.cos(a); // 1 at the front, -1 at the back
        p.style.transform = `translate(-50%, -100%) translate(calc(${Math.sin(a).toFixed(4)} * var(--rx)), calc(${z.toFixed(4)} * var(--ry))) scale(${(0.66 + 0.34 * ((z + 1) / 2) ** 1.4).toFixed(3)})`;
        p.style.zIndex = `${Math.round((z + 1) * 50)}`;
        p.style.filter = z < 0.2 ? `brightness(${(0.8 + 0.2 * ((z + 1) / 1.2)).toFixed(2)})` : "";
      });
      const now = ((Math.round(turn) % N) + N) % N;
      if (now !== shown) setFront((shown = now));
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!held && !calm && now - rest > 3400 && !el.matches(":hover")) {
        goal.current = Math.round(goal.current) + 1;
        rest = now;
      }
      if (Math.abs(goal.current - turn) < 0.0005) return;
      turn += (goal.current - turn) * (calm ? 1 : 0.085);
      place();
    };
    const down = (e: PointerEvent) => {
      if (e.button) return;
      held = { x: e.clientX, from: goal.current, id: e.pointerId };
      el.dataset.held = "";
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (held) goal.current = held.from - ((e.clientX - held.x) / el.clientWidth) * 3.2;
    };
    const up = () => {
      if (!held) return;
      held = null;
      delete el.dataset.held;
      goal.current = Math.round(goal.current);
      rest = performance.now();
    };
    place();
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      rest = performance.now();
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    seen.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  const by = (n: number) => () => {
    goal.current = Math.round(goal.current) + n;
  };
  const item = dishes[front];
  return (
    <div className="tt-side">
      <div ref={ring} className="tt" aria-hidden="true">
        <div className="tt-foot" />
        <div className="tt-top" />
        {dishes.map((d) => (
          <div key={d.id} className="tt-dish">
            <Photo id={d.id} sizes="(max-width: 860px) 45vw, 26vw" />
          </div>
        ))}
      </div>
      <div className="tt-label">
        <button type="button" className="tt-arrow" onClick={by(-1)} aria-label="Previous dish">
          ‹
        </button>
        <div aria-live="polite">
          <strong className="display">{item.name}</strong>
          <span className="price">{priceText(item.price)}</span>
        </div>
        <AddButton id={item.id} />
        <button type="button" className="tt-arrow" onClick={by(1)} aria-label="Next dish">
          ›
        </button>
      </div>
    </div>
  );
}

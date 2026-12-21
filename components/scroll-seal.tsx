"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Crown } from "./chrome";
import "./scroll-seal.css";

/** Height of the seal, the part you hold. Matches --seal in the stylesheet. */
const SEAL = 34;

const root = () => document.documentElement;
const room = () => root().scrollHeight - innerHeight;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

type Stop = { id: string; name: string; top: number; at: number };

/**
 * The page's scroll bar: a track full of chocolate that empties as the crown seal rolls down it. Each bead
 * is a section; press one to go there. It drags and clicks like a normal bar, and only mirrors the page, so it
 * is hidden from screen readers. The stylesheet shows it to a mouse only.
 */
export function ScrollSeal() {
  const path = usePathname();
  const bar = useRef<HTMLDivElement>(null);
  const [stops, setStops] = useState<Stop[]>([]);

  useEffect(() => {
    const el = bar.current!;
    const look = () => {
      const at = clamp(scrollY / Math.max(1, room()));
      el.style.setProperty("--at", `${at}`);
      el.style.setProperty("--y", `${at * (el.clientHeight - SEAL)}px`);
    };
    const measure = () => {
      el.toggleAttribute("data-idle", room() < 40);
      look();
      const nav = document.querySelector<HTMLElement>(".top")?.offsetHeight ?? 0;
      setStops(
        [...document.querySelectorAll<HTMLElement>("main section[aria-labelledby]")].flatMap((s) => {
          // The page you came from stays mounted but hidden; its sections have no size
          if (!s.offsetHeight) return [];
          const id = s.getAttribute("aria-labelledby")!;
          const name = s.querySelector(`[id="${id}"]`)?.textContent;
          const settle = s.querySelector<HTMLElement>(".settle-here");
          const mark = settle?.offsetHeight ? settle : s;
          const top = Math.min(room(), mark.getBoundingClientRect().top + scrollY - nav);
          return name ? [{ id, name, top, at: clamp(top / Math.max(1, room())) }] : [];
        }),
      );
    };
    addEventListener("scroll", look, { passive: true });
    // Fires at once, then whenever the page or window changes height
    const sized = new ResizeObserver(measure);
    sized.observe(document.body);
    // The bar itself only changes length with the navbar, which moves the seal but not the sections
    const bent = new ResizeObserver(look);
    bent.observe(el);
    return () => {
      removeEventListener("scroll", look);
      sized.disconnect();
      bent.disconnect();
    };
  }, [path]);

  const grab = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button || (e.target as Element).closest("button")) return;
    e.preventDefault();
    const el = e.currentTarget;
    // Measured afresh each time: the bar grows and shrinks as the navbar comes and goes
    const spot = (y: number) => {
      const box = el.getBoundingClientRect();
      return { y: y - box.top, run: box.height - SEAL };
    };
    const start = spot(e.clientY);
    const from = start.y - clamp(scrollY / room()) * start.run;
    // Pressing away from the seal brings it to the pointer
    const hold = from >= 0 && from <= SEAL ? from : SEAL / 2;
    const move = (clientY: number) => {
      const { y, run } = spot(clientY);
      scrollTo({ top: clamp((y - hold) / run) * room(), behavior: "instant" });
    };
    const drag = (ev: PointerEvent) => move(ev.clientY);
    const drop = () => {
      el.removeEventListener("pointermove", drag);
      el.removeEventListener("pointerup", drop);
      el.removeEventListener("pointercancel", drop);
      delete el.dataset.held;
    };
    el.setPointerCapture(e.pointerId);
    el.dataset.held = "";
    el.addEventListener("pointermove", drag);
    el.addEventListener("pointerup", drop);
    el.addEventListener("pointercancel", drop);
    move(e.clientY);
  };

  return (
    <div ref={bar} className="roll" aria-hidden="true" onPointerDown={grab}>
      <span className="roll-track" />
      <span className="roll-left" />
      {stops.map((s) => (
        <button
          key={s.id}
          type="button"
          tabIndex={-1}
          style={{ "--s": s.at } as React.CSSProperties}
          onClick={() => scrollTo({ top: s.top })}
        >
          <span>{s.name}</span>
        </button>
      ))}
      <span className="roll-seal">
        <Crown />
      </span>
    </div>
  );
}

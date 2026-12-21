"use client";
import { useEffect } from "react";

/**
 * Helps the page come to rest with a section filling the screen, at its .settle-here mark.
 *
 * It only ever finishes a movement: if you stop just short of a mark it carries you on to it, and if you slip
 * just past one it brings you back. It never pulls you back to a mark you are leaving, which the browser's own
 * scroll snapping does, and which can trap a slow scroll in place.
 */
export function Settle() {
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let way = 0; // the way the visitor is going: 1 down, -1 up
    let from = scrollY; // where this movement began
    let moving = false;
    let touching = false;
    let touchY = 0;
    let timer = 0;

    const go = (dir: number) => {
      if (!moving) from = scrollY;
      moving = true;
      way = Math.sign(dir) || way;
    };
    const rest = () => {
      if (!moving || touching || calm.matches || document.querySelector(".roll[data-held]")) return;
      moving = false;
      const nav = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const end = document.documentElement.scrollHeight - innerHeight;
      for (const mark of document.querySelectorAll<HTMLElement>(".settle-here")) {
        if (!mark.offsetHeight) continue;
        const to = Math.min(end, Math.round(mark.getBoundingClientRect().top + scrollY - nav));
        const ahead = (to - scrollY) * way;
        if (Math.abs(ahead) < 2 || ahead > innerHeight * 0.2 || ahead < innerHeight * -0.06) continue;
        if (Math.abs(from - to) < innerHeight * 0.1) continue;
        scrollTo({ top: to, behavior: "smooth" });
        return;
      }
    };
    const soon = () => {
      clearTimeout(timer);
      timer = window.setTimeout(rest, 160);
    };
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && e.deltaY) go(e.deltaY);
      soon();
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as Element).closest?.("input, textarea, select, [contenteditable]")) return;
      if (["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) go(1);
      else if (["ArrowUp", "PageUp"].includes(e.key) || e.key === " ") go(-1);
    };
    const onTouchStart = (e: TouchEvent) => {
      touching = true;
      moving = false;
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      if (Math.abs(touchY - y) > 2) go(touchY - y);
      touchY = y;
    };
    const onTouchEnd = () => {
      touching = false;
      soon();
    };
    // A link to a mark on this page does nothing if the address already ends in it, so go there by hand
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href*='#']");
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || !link.hash) return;
      if (link.pathname !== location.pathname || link.hash !== location.hash) return;
      document.getElementById(link.hash.slice(1))?.scrollIntoView();
    };

    const quiet = { passive: true } as const;
    addEventListener("scroll", soon, quiet);
    addEventListener("wheel", onWheel, quiet);
    addEventListener("touchstart", onTouchStart, quiet);
    addEventListener("touchmove", onTouchMove, quiet);
    addEventListener("touchend", onTouchEnd, quiet);
    addEventListener("touchcancel", onTouchEnd, quiet);
    addEventListener("keydown", onKey);
    addEventListener("click", onClick);
    return () => {
      clearTimeout(timer);
      removeEventListener("scroll", soon);
      removeEventListener("wheel", onWheel);
      removeEventListener("touchstart", onTouchStart);
      removeEventListener("touchmove", onTouchMove);
      removeEventListener("touchend", onTouchEnd);
      removeEventListener("touchcancel", onTouchEnd);
      removeEventListener("keydown", onKey);
      removeEventListener("click", onClick);
    };
  }, []);
  return null;
}

"use client";
import { useEffect } from "react";

/**
 * Puts the navbar away while scrolling down, and brings it back only when the visitor scrolls up.
 * Sets data-nav="away" on <html>; the movement itself is in globals.css.
 *
 * The page also moves by itself, as sections settle into place or a link is followed. So what counts is
 * which way the visitor last asked to go, not just which way the page happened to move.
 */
export function NavHide() {
  useEffect(() => {
    const root = document.documentElement;
    let last = scrollY;
    let run = 0; // distance covered in the current direction
    let wish = 0; // the way the visitor last asked to go: 1 down, -1 up
    let touchY = 0;

    const show = () => delete root.dataset.nav;
    const hide = () => (root.dataset.nav = "away");
    const onScroll = () => {
      const y = Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight));
      const moved = y - last;
      last = y;
      if (y < 80) {
        run = 0;
        return show();
      }
      if (!moved) return;
      run = Math.sign(moved) === Math.sign(run) ? run + moved : moved;
      const dragging = document.querySelector(".roll[data-held]");
      // After scrolling up, a short move down is only a section settling; a long one is a link
      if (run > 6 && (wish >= 0 || dragging || run > innerHeight * 0.4)) hide();
      else if (run < -6 && (wish < 0 || dragging)) show();
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY && !e.ctrlKey) wish = Math.sign(e.deltaY);
    };
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      if (Math.abs(touchY - y) > 2) wish = Math.sign(touchY - y);
      touchY = y;
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowUp", "PageUp", "Home"].includes(e.key) || (e.key === " " && e.shiftKey)) wish = -1;
      else if (["ArrowDown", "PageDown", "End", " "].includes(e.key)) wish = 1;
    };

    const quiet = { passive: true } as const;
    addEventListener("scroll", onScroll, quiet);
    addEventListener("wheel", onWheel, quiet);
    addEventListener("touchstart", onTouchStart, quiet);
    addEventListener("touchmove", onTouchMove, quiet);
    addEventListener("keydown", onKey);
    return () => {
      show();
      removeEventListener("scroll", onScroll);
      removeEventListener("wheel", onWheel);
      removeEventListener("touchstart", onTouchStart);
      removeEventListener("touchmove", onTouchMove);
      removeEventListener("keydown", onKey);
    };
  }, []);
  return null;
}

"use client";
import { useEffect, useRef, useState } from "react";
import { AddButton } from "./list";
import { Photo } from "./photo";

const steps = [
  { title: "Start with the waffle", text: "Golden, with pockets deep enough to hold what comes next.", until: 0.1 },
  { title: "Pour three chocolates", text: "Belgian dark, then milk, then white.", until: 0.61 },
  { title: "Finish with fresh fruit", text: "Strawberry, kiwi, banana and pineapple.", until: 2 },
];

export function WaffleBuild() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    const el = section.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stop: (() => void) | undefined;
    let gone = false;
    const progress = () => {
      const r = el.getBoundingClientRect();
      // Starts once the drips have gone and the stage has locked, not while it is still arriving
      const drip = parseFloat(getComputedStyle(el).paddingTop);
      return Math.min(1, Math.max(0, (-r.top - drip) / Math.max(1, r.height - drip - innerHeight)));
    };
    const onScroll = () => {
      const p = progress();
      setStep(steps.findIndex((s) => p < s.until));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    // The photo layers are only downloaded once the waffle is about to be needed
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        import("./waffle-scene")
          .then(({ mountWaffle }) => canvas.current && mountWaffle(canvas.current, progress, calm, () => gone))
          .then((end) => {
            if (!end) return;
            if (gone) end();
            else stop = end;
          })
          .catch((err) => {
            console.error(err);
            if (!gone) setFlat(true);
          });
      },
      { rootMargin: "1200px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      removeEventListener("scroll", onScroll);
      stop?.();
    };
  }, []);

  return (
    <section ref={section} className="build" aria-labelledby="build-title">
      <div className="build-stage">
        {flat ? (
          <Photo id="waffle-monarch" sizes="(max-width: 860px) 96vw, 58vw" className="build-photo" />
        ) : (
          <canvas ref={canvas} className="build-canvas" aria-hidden="true" />
        )}
        <div className="build-copy">
          <h2 id="build-title" className="display">
            Waffle Monarch
          </h2>
          <ol className="steps">
            {steps.map((s, k) => (
              <li key={s.title} aria-current={k === step ? "step" : undefined}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="build-buy">
            <strong>AED 40</strong>
            <AddButton id="waffle-monarch" />
          </div>
        </div>
      </div>
      <span className="settle-here" />
    </section>
  );
}

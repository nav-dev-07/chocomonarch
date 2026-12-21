"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { cardOffer } from "@/lib/offers";
import { useTotals } from "./list";
import "./bill.css";

const MIN = 10;
const MAX = 300;
const show = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

/** Where the liquid sits in the photo of the jar, as % of its height. */
const TOP = 27.65;
const BOTTOM = 94.85;
const SPLIT = TOP + ((BOTTOM - TOP) * cardOffer.percent) / 100;

/** The pink layer, cut along a surface that sits at `level` % and leans and ripples by `slosh`. */
function surface(level: number, slosh: number, phase = 0) {
  const points = Array.from({ length: 25 }, (_, k) => {
    const x = k / 24;
    const y = level + slosh * (x - 0.5) * 2 + slosh * 0.35 * Math.sin(x * 9 + phase);
    // The liquid fills the jar's body, which is the left 74% of the photo
    return `${(x * 74).toFixed(2)}% ${y.toFixed(2)}%`;
  });
  return `polygon(0% 0%, ${points.join(", ")}, 74% 0%)`;
}

/** The bill as a jar of milkshake: chocolate is what you pay, and the pink fifth on top is what you save. */
export function Bill({ children }: { children: ReactNode }) {
  const [bill, setBill] = useState(120);
  const { lo } = useTotals();
  const ok = bill >= cardOffer.minimum;
  const save = ok ? (bill * cardOffer.percent) / 100 : 0;

  const pink = useRef<HTMLDivElement>(null);
  const stir = useRef<(push: number, full: boolean) => void>(() => {});

  useEffect(() => {
    const el = pink.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stir.current = (_, full) => (el.style.clipPath = surface(full ? SPLIT : 0, 0));
      return;
    }
    let raf = 0;
    let before = 0;
    let slosh = 0;
    let speed = 0;
    let level = SPLIT;
    let goal = SPLIT;
    let clock = 0;
    const frame = (now: number) => {
      const dt = Math.min((now - before) / 1000, 0.032);
      before = now;
      clock += dt;
      speed += (-150 * slosh - 3.6 * speed) * dt;
      slosh += speed * dt;
      level += (goal - level) * (1 - Math.exp(-dt * 5));
      const still = Math.abs(slosh) < 0.02 && Math.abs(speed) < 0.2 && Math.abs(goal - level) < 0.05;
      el.style.clipPath = still ? surface(goal, 0) : surface(level, slosh, clock * 9);
      raf = still ? 0 : requestAnimationFrame(frame);
    };
    stir.current = (push, full) => {
      goal = full ? SPLIT : TOP - 1;
      speed = Math.max(-34, Math.min(34, speed + push));
      if (raf) return;
      before = performance.now();
      raf = requestAnimationFrame(frame);
    };
    return () => cancelAnimationFrame(raf);
  }, []);

  const change = (next: number) => {
    if (next === bill) return;
    setBill(next);
    stir.current(Math.sign(next - bill) * (6 + Math.min(16, Math.abs(next - bill) * 0.5)), next >= cardOffer.minimum);
  };

  return (
    <div className="jar-split">
      <div>
        {children}
        {lo > 0 && (
          <button type="button" className="button small from-list" onClick={() => change(Math.min(MAX, lo))}>
            Use my list, from AED {lo}
          </button>
        )}
      </div>

      <div className="jar-stage">
        <div className="jar" data-saving={ok || undefined}>
          <Image src="/offers/jar.webp" alt="" width={736} height={1262} sizes="(max-width: 860px) 60vw, 30vw" draggable={false} />
          <div ref={pink} className="jar-pink" style={{ clipPath: surface(SPLIT, 0) }}>
            <Image src="/offers/jar-pink.webp" alt="" fill sizes="(max-width: 860px) 60vw, 30vw" draggable={false} />
          </div>
          <svg className="jar-lines" viewBox="0 0 736 1262" aria-hidden="true">
            <path className="to-save" d="M452 462 540 340H630" />
            <circle className="to-save" cx="452" cy="462" r="9" />
            <path className="to-pay" d="M190 850 70 930H-40" />
            <circle className="to-pay" cx="190" cy="850" r="9" />
          </svg>
          <p className="says save" aria-hidden="true">
            {ok ? "You save" : "Spend"}
            <b className="display">AED {show(ok ? save : cardOffer.minimum - bill)}</b>
            {!ok && "more to save"}
          </p>
          <p className="says pay" aria-hidden="true">
            You pay
            <b className="display">AED {show(bill - save)}</b>
          </p>
        </div>

        <div className="jar-slider" style={{ "--at": `${((bill - MIN) / (MAX - MIN)) * 100}%` } as CSSProperties}>
          <label htmlFor="bill">
            Your bill
            <output htmlFor="bill" className="display">
              AED {bill}
            </output>
          </label>
          <input id="bill" type="range" min={MIN} max={MAX} step={5} value={bill} aria-valuetext={`AED ${bill}`} onChange={(e) => change(Number(e.target.value))} />
        </div>

        <p className="bill-result sr" aria-live="polite">
          {ok
            ? `You pay AED ${show(bill - save)} and save AED ${show(save)}.`
            : `Spend AED ${cardOffer.minimum - bill} more to get the discount.`}
        </p>
      </div>
    </div>
  );
}

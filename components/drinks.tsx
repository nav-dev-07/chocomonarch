"use client";
import { useState } from "react";
import { itemsById, priceText } from "@/lib/menu";
import { AddButton } from "./list";
import { Photo } from "./photo";
import "./drinks.css";

const drinks = [
  "monster-milk-shake",
  "strawberry-milk-shake",
  "blue-lagoon-soda-cooler",
  "orange-juice",
  "strawberry-smoothie",
  "caramel-macchiato",
  "lemon-and-mint",
  "mix-fruits-juice",
].map((id) => itemsById.get(id)!);

// The puddle settles into a slightly different shape for each drink. All three share the same
// commands, so the browser can flow from one to the next.
const puddles = [
  "M870 0C800 60 790 110 680 130C560 150 380 165 234 252C90 340 4 460 4 585C4 700 60 760 110 810C170 865 201 900 201 1000L1000 1000L1000 0Z",
  "M800 0C760 80 740 100 640 112C500 128 350 190 220 300C80 420 30 480 22 600C14 710 40 790 120 840C210 890 260 920 280 1000L1000 1000L1000 0Z",
  "M900 0C850 40 800 130 690 160C580 185 400 140 260 230C110 330 20 420 10 550C0 680 80 740 100 800C124 870 150 910 160 1000L1000 1000L1000 0Z",
];

// On upright phones the puddle sits above the list, so it closes at the bottom
const roundPuddle = "M820 0C760 70 700 150 560 200C360 270 120 330 50 520C-20 720 110 880 330 930C560 985 720 900 860 930C930 945 970 940 1000 915L1000 0Z";

/** Drinks as a list; whichever one you point at is poured large onto the puddle beside it. */
export function Drinks() {
  const [on, setOn] = useState(0);
  return (
    <div className="drinks">
      <svg className="puddle" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <path className="puddle-tall" style={{ d: `path("${puddles[on % puddles.length]}")` }} d={puddles[0]} />
        <path className="puddle-round" d={roundPuddle} />
      </svg>

      <div className="glasses" aria-hidden="true">
        {drinks.map((item, k) => (
          <div key={item.id} data-place={k === on ? "on" : k < on ? "before" : "after"}>
            <Photo id={item.id} sizes="(max-width: 860px) 60vw, 45vw" />
          </div>
        ))}
      </div>

      <ul className="drink-list">
        {drinks.map((item, k) => (
          <li
            key={item.id}
            data-on={k === on || undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOn(k)}
            onFocus={() => setOn(k)}
            onClick={() => setOn(k)}
          >
            <button type="button" className="drink-pick" aria-pressed={k === on}>
              <span className="display">{item.name}</span>
              {item.note && <small>{item.note}</small>}
            </button>
            <span className="price">{priceText(item.price)}</span>
            <div className="drink-add">
              <AddButton id={item.id} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

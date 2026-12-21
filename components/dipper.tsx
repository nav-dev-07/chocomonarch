"use client";
import { chocolates, dip, useChocolate } from "@/lib/stores";

const names = { dark: "Dark", milk: "Milk", white: "White" };

/** Three pieces of chocolate that re-dip the whole site. */
export function Dipper() {
  const now = useChocolate();
  return (
    <div className="dipper" role="group" aria-label="Pick your chocolate">
      <span className="dipper-label">Pick your chocolate</span>
      {chocolates.map((c) => (
        <button
          key={c}
          type="button"
          title={names[c]}
          aria-label={names[c]}
          className={`dip dip-${c}`}
          aria-pressed={now === c}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            dip(c, r.left + r.width / 2, r.top + r.height / 2);
          }}
        />
      ))}
    </div>
  );
}

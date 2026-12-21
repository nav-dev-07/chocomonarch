"use client";
import { useState } from "react";
import { CLOSE, OPEN, hourLabel, type Offer } from "@/lib/offers";
import { Sleeves, askNote, useWeek } from "./week-sleeves";

const pct = (h: number) => ((h - OPEN) / (CLOSE - OPEN)) * 100;

function Slot({ o, hour }: { o: Offer; hour: number }) {
  const on = hour >= o.from && hour < o.to;
  return (
    <li className="slot" data-on={on || undefined}>
      <div className="slot-name">
        <strong>{o.title}</strong>
        <span>
          {o.where}
          {!o.confirmed && <span className="tag">Check with the café first</span>}
        </span>
      </div>
      <div className="slot-track">
        <span className="slot-fill" style={{ left: `${pct(o.from)}%`, right: `${100 - pct(o.to)}%` }}>
          {o.from === OPEN && o.to === CLOSE ? "All day" : `${hourLabel(o.from)} to ${hourLabel(o.to)}`}
        </span>
      </div>
    </li>
  );
}

export function WeekPlanner() {
  const all = useWeek();
  const { now, day, name } = all;
  const onThisDay = all.on(day);
  const [chosen, setChosen] = useState<number | null>(null);
  const live = now ? Math.min(CLOSE - 0.5, Math.max(OPEN, Math.floor(now.hour * 2) / 2)) : 12;
  const hour = chosen ?? live;
  const on = onThisDay.filter((o) => hour >= o.from && hour < o.to).length;

  return (
    <div className="sleeves-week">
      <Sleeves {...all} />
      <p className="sleeves-note">{askNote}</p>
      <div className="planner">
        <h2 aria-live="polite">
          {name} at {hourLabel(hour)}: {on} {on === 1 ? "offer" : "offers"} to ask for
        </h2>
        <div className="clock">
          <label htmlFor="hour">What time are you coming?</label>
          <div>
            <input
              id="hour"
              type="range"
              min={OPEN}
              max={CLOSE - 0.5}
              step={0.5}
              value={hour}
              aria-valuetext={hourLabel(hour)}
              onChange={(e) => setChosen(Number(e.target.value))}
            />
            <div className="clock-ends" aria-hidden="true">
              <span>10 am</span>
              <span>10 pm</span>
            </div>
          </div>
        </div>
        <ul className="slots">
          {onThisDay.map((o) => (
            <Slot key={o.id} o={o} hour={hour} />
          ))}
        </ul>
      </div>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CLOSE, OPEN, hourLabel, offers, week, type Offer } from "@/lib/offers";
import { useGulfNow } from "@/lib/stores";
import "./week-sleeves.css";

/** Days with their own offer get their own wrapper. */
const paper: Record<string, string> = { "ladies-day": "pink", "kids-day": "yellow" };

const hours = (o: Offer) => (o.from === OPEN && o.to === CLOSE ? "All day" : `${hourLabel(o.from)} to ${hourLabel(o.to)}`);

/** Marks an offer only guests have mentioned; the note under the ticket explains it. */
function Ask({ o }: { o: Offer }) {
  if (o.confirmed) return null;
  return (
    <>
      <span aria-hidden="true">*</span>
      <span className="sr"> (check with the café first)</span>
    </>
  );
}

/** The chosen day (today until one is picked) and what is on. */
export function useWeek() {
  const now = useGulfNow();
  const [picked, pick] = useState<number | null>(null);
  const day = picked ?? now?.day ?? 1;
  const live = offers.filter((o) => !(o.until && now && now.date > o.until));
  // A day's own offer leads; the ones that run daily follow
  const on = (d: number) => live.filter((o) => o.days.includes(d)).sort((a, b) => a.days.length - b.days.length);
  return { now, day, pick, on, name: week.find((d) => d.day === day)!.name };
}

export type Week = ReturnType<typeof useWeek>;

export const askNote = "* Guests have mentioned these. Check with the café first.";

/** The week as seven wrapped bars. The chocolate rises out of the one you pick. */
export function Sleeves({ now, day, pick, on }: Week) {
  const today = now?.day;
  const row = useRef<HTMLDivElement>(null);

  // On a phone the bars scroll sideways, so bring today's into view without moving the page
  useEffect(() => {
    const el = row.current;
    const bar = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (el && bar) el.scrollLeft = bar.offsetLeft - (el.clientWidth - bar.offsetWidth) / 2;
  }, [today]);

  return (
    <div ref={row} className="sleeves" role="group" aria-label="Pick a day">
      {week.map((d) => {
        const lead = on(d.day)[0];
        const card = lead.id === "emirates-islamic";
        return (
          <button
            key={d.day}
            type="button"
            className="sleeve"
            data-paper={paper[lead.id]}
            aria-pressed={d.day === day}
            onClick={() => pick(d.day)}
          >
            <span className="sleeve-bar" />
            <span className="sleeve-foil" />
            <span className="sleeve-paper" />
            <span className="sleeve-print">
              <span className="sleeve-day display">{d.short}</span>
              {today === d.day && <span className="sleeve-today">Today</span>}
              <span className="sleeve-offer">
                {card ? "20% off" : lead.title}
                <Ask o={lead} />
              </span>
              <span className="sleeve-sub">{card ? "Emirates Islamic card" : lead.where}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** The bars with the chosen day's ticket sliding out from under them. */
export function WeekSleeves() {
  const all = useWeek();
  const { day, on, name } = all;
  return (
    <div className="sleeves-week">
      <Sleeves {...all} />
      <div className="ticket" aria-live="polite">
        <div key={day} className="ticket-in">
          <h3 className="display">{name}</h3>
          <ul>
            {on(day).map((o) => (
              <li key={o.id}>
                <strong>
                  {o.title}
                  <Ask o={o} />
                </strong>
                <span>
                  {hours(o)}, {o.where === "Ask your branch" ? "ask your branch" : o.where}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="sleeves-foot">
        <p>{askNote}</p>
        <Link className="button" href="/offers">
          See times and terms
        </Link>
      </div>
    </div>
  );
}

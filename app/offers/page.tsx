import type { Metadata } from "next";
import { Bill } from "@/components/bill";
import { Domes } from "@/components/domes";
import { Drips } from "@/components/drips";
import { WeekPlanner } from "@/components/week-bar";
import { offers } from "@/lib/offers";
import { branches } from "@/lib/site";

export const metadata: Metadata = {
  title: "Offers",
  description:
    "See which offers run at The Choco Monarch on any day of the week, including 20% off with an Emirates Islamic card.",
};

export default function OffersPage() {
  const card = offers.find((o) => o.id === "emirates-islamic")!;
  const unconfirmed = offers.filter((o) => !o.confirmed);
  return (
    <>
      <section className="band page light-page">
        <h1 className="display">Snap off a day</h1>
        <p className="lead">Seven bars, one for each day. Pick a day and a time to see what&apos;s on.</p>
        <WeekPlanner />
      </section>

      <section className="band field card-band" aria-labelledby="card">
        <Drips seed={310} />
        <span className="settle-here" />
        <Bill>
          <h2 id="card" className="display">
            20% off
          </h2>
          <p className="lead">
            Pay with an Emirates Islamic card and take a fifth off food and drinks, in Dubai and Sharjah.
          </p>
          <ul className="terms">
            {card.terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <a className="text-link" href={card.source}>
            Read the terms at Emirates Islamic
          </a>
        </Bill>
      </section>

      {unconfirmed.length > 0 && (
        <section className="band light-page after-drip" aria-labelledby="rest">
          <Drips from="field" seed={327} />
          <span className="settle-here" />
          <div className="asks-head">
            <div>
              <h2 id="rest" className="display">
                Ask us about
              </h2>
              <p className="lead">Guests have mentioned these offers. Call to check the details before you make the trip.</p>
            </div>
            <div className="hero-actions">
              {branches.map((b) => (
                <a key={b.id} className="button" href={`tel:${b.tel}`}>
                  Call {b.city}
                </a>
              ))}
            </div>
          </div>
          <Domes offers={unconfirmed} />
        </section>
      )}
    </>
  );
}

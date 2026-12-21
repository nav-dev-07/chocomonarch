import Image from "next/image";
import Link from "next/link";
import { branches } from "@/lib/site";
import { Crown } from "./chrome";
import { Drips } from "./drips";
import "./invitations.css";

/** Where to find the café: two sealed invitations sliding out of chocolate envelopes. */
export function Invitations() {
  return (
    <section className="screen field visit" aria-labelledby="visit-title">
      <Drips from="raised" seed={445} />
      <div className="stage">
        <div className="visit-title">
          <Crown />
          <h2 id="visit-title" className="display">
            Come hungry
          </h2>
          <Link className="button" href="/menu">
            See the menu
          </Link>
        </div>
        <div className="invites">
          {branches.map((b) => (
            <article key={b.id} className="invite">
              <div className="envelope-back" />
              <div className="invite-slot">
                <div className="card">
                  <div className="paper" />
                  <div className="words">
                    <h3 className="display">{b.city}</h3>
                    <p className="place">{b.place}</p>
                    <address>{b.address}</address>
                    <p>
                      {b.hours}
                      {b.hoursNote && <small>{b.hoursNote}</small>}
                    </p>
                    <a className="phone" href={`tel:${b.tel}`}>
                      {b.phone}
                    </a>
                    <a className="button" href={b.map} aria-label={`Get directions to ${b.place}, ${b.city}`}>
                      Get directions
                    </a>
                  </div>
                  <span className="wax">
                    <Image src="/visit/seal.webp" alt="" fill sizes="220px" />
                  </span>
                </div>
              </div>
              <div className="envelope-front" />
            </article>
          ))}
          <Image className="crumbs left" src="/visit/crumbs-left.webp" alt="" width={354} height={420} sizes="110px" />
          <Image className="crumbs right" src="/visit/crumbs-right.webp" alt="" width={336} height={420} sizes="110px" />
        </div>
      </div>
      <span className="settle-here" id="visit" />
    </section>
  );
}

import Link from "next/link";
import { branches, links } from "@/lib/site";
import { Crown } from "./chrome";
import { Drips } from "./drips";
import { HomeLink } from "./nav-links";
import { Turntable } from "./turntable";
import "./footer.css";

/** Where to go and who to call, beside a platter of the café's own dishes to spin and order from. */
export function Footer() {
  return (
    <footer className="screen foot">
      <Drips seed={357} />
      <div className="stage">
        <div className="foot-words">
          <HomeLink className="foot-crown" aria-label="The Choco Monarch, back to the start">
            <Crown />
          </HomeLink>
          <p className="display foot-line">Taste like an emperor</p>
          <ul className="foot-branches">
            {branches.map((b) => (
              <li key={b.id}>
                <strong className="display">{b.city}</strong>
                <span>{b.place}</span>
                <a href={`tel:${b.tel}`}>{b.phone}</a>
              </li>
            ))}
          </ul>
          <nav aria-label="Footer" className="foot-nav">
            <ul>
              <li>
                <Link href="/menu">Menu</Link>
              </li>
              <li>
                <Link href="/offers">Offers</Link>
              </li>
              <li>
                <Link href="/#visit">Visit</Link>
              </li>
            </ul>
            <ul>
              <li>
                <a href={links.instagram}>Instagram</a>
              </li>
              <li>
                <a href={links.facebook}>Facebook</a>
              </li>
              <li>
                <a href={links.franchise}>Franchise</a>
              </li>
            </ul>
          </nav>
        </div>
        <Turntable />
      </div>
      <span className="settle-here" />
    </footer>
  );
}

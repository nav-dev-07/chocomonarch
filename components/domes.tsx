import Image from "next/image";
import type { Offer } from "@/lib/offers";
import { Photo } from "./photo";
import "./domes.css";

/** What waits under each dome: something moulded in chocolate, or a real dish from the menu. */
const under: Record<string, { moulded: string; width: number; height: number } | { dish: string }> = {
  "happy-hours": { moulded: "/offers/clock.webp", width: 511, height: 520 },
  "ladies-day": { dish: "strawberry-milk-shake" },
  "kids-day": { dish: "ice-cream-bowl" },
  students: { moulded: "/offers/cap.webp", width: 620, height: 434 },
};

/** Offers served under glass. Point at one and its dome lifts. */
export function Domes({ offers }: { offers: Offer[] }) {
  return (
    <ul className="domes">
      {offers.map((o) => {
        const thing = under[o.id] ?? { dish: "choco-lava" };
        return (
          <li key={o.id}>
            <div className="served-dome" aria-hidden="true">
              <Image className="dome-stand" src="/offers/stand.webp" alt="" width={760} height={362} sizes="(max-width: 860px) 42vw, 20vw" />
              <div className="dome-thing" data-id={o.id}>
                {"dish" in thing ? (
                  <Photo id={thing.dish} sizes="(max-width: 860px) 30vw, 14vw" />
                ) : (
                  <Image src={thing.moulded} alt="" width={thing.width} height={thing.height} sizes="(max-width: 860px) 30vw, 14vw" />
                )}
              </div>
              <Image className="dome-glass" src="/offers/dome.webp" alt="" width={666} height={900} sizes="(max-width: 860px) 36vw, 18vw" />
            </div>
            <h3 className="display">{o.title}</h3>
            <p>{o.summary}</p>
            <p className="fine">{o.where}</p>
          </li>
        );
      })}
    </ul>
  );
}

import Link from "next/link";
import { Drinks } from "@/components/drinks";
import { Drips } from "@/components/drips";
import { ChocolateBox } from "@/components/chocolate-box";
import { Hero } from "@/components/hero";
import { Invitations } from "@/components/invitations";
import { Marquee } from "@/components/marquee";
import { WaffleBuild } from "@/components/waffle-build";
import { WeekSleeves } from "@/components/week-sleeves";
import { bestSellers } from "@/lib/menu";

export default function Home() {
  return (
    <>
      <Hero />

      <Marquee />
      <div className="drip-into">
        <Drips seed={108} />
      </div>
      <WaffleBuild />

      <section className="screen field" aria-labelledby="best">
        <Drips from="band" seed={159} />
        <div className="stage">
          <div className="screen-head">
            <h2 id="best" className="display">
              Best sellers
            </h2>
            <Link className="button ghost small" href="/menu">
              Full menu
            </Link>
          </div>
          <ChocolateBox items={bestSellers} />
        </div>
        <span className="settle-here" />
      </section>

      <section className="screen sip" aria-labelledby="sip">
        <Drips from="field" seed={216} />
        <div className="stage">
          <h2 id="sip" className="display">
            Wash it down
          </h2>
          <Drinks />
        </div>
        <span className="settle-here" />
      </section>

      <section className="band raised one-screen" aria-labelledby="week">
        <h2 id="week" className="display">
          Snap off a day
        </h2>
        <p className="lead">Seven bars, one for each day. Pick one to see its offers.</p>
        <WeekSleeves />
        <span className="settle-here" />
      </section>

      <Invitations />
    </>
  );
}

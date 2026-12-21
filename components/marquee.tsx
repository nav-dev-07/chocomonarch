import { Photo } from "./photo";

const dishes = [
  ["Crêpes", "crepe-monarch"],
  ["Waffles", "waffle-monarch"],
  ["Milk shakes", "strawberry-milk-shake"],
  ["Pancakes", "monarch-pancake"],
  ["Hot chocolate", "monarch-hot-chocolate"],
  ["Brownies", "monarch-brownies"],
];

/** Real dishes riding a ribbon, on the strip of chocolate that drips into the waffle. It pauses on hover. */
export function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="ribbon">
        <div className="ribbon-run">
          {[...dishes, ...dishes].map(([word, id], k) => (
            <span key={k}>
              <span className="display">{word}</span>
              <Photo id={id} sizes="160px" eager />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

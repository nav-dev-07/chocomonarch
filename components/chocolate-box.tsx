import { priceText, type Item } from "@/lib/menu";
import { AddButton } from "./list";
import { Photo } from "./photo";

/** An open box of chocolates with a dish in each compartment. */
export function ChocolateBox({ items }: { items: Item[] }) {
  return (
    <div className="box">
      <ul className="box-tray">
        {items.map((item) => (
          <li key={item.id} className="cell">
            <Photo id={item.id} sizes="(max-width: 860px) 45vw, 320px" eager />
            <h3 className="display">{item.name}</h3>
            <div className="foot-row">
              <span className="price">{priceText(item.price)}</span>
              <div className="reveal">
                <div>
                  <AddButton id={item.id} />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

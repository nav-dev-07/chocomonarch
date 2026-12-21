"use client";
import { useState } from "react";
import { menu, priceText } from "@/lib/menu";
import { AddButton } from "./list";
import { Photo } from "./photo";

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** A shorter list starts from its beginning, however far down the page you were. */
const toTop = () => scrollY > 120 && scrollTo({ top: 0, behavior: "instant" });

export function MenuBrowser() {
  const [query, setQuery] = useState("");
  const [only, setOnly] = useState<string | null>(null);
  const q = plain(query.trim());
  const groups = menu
    .filter((g) => !only || g.id === only)
    .map((g) => ({ ...g, items: g.items.filter((it) => !q || plain(`${it.name} ${it.note ?? ""} ${g.name}`).includes(q)) }))
    .filter((g) => g.items.length);

  return (
    <>
      <div className="menu-tools">
        <h1 className="display">The menu</h1>
        <input
          id="menu-search"
          type="search"
          placeholder="Search, e.g. kiwi"
          aria-label="Search the menu"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            toTop();
          }}
        />
        <div className="menu-pick">
          <select
            id="menu-section"
            aria-label="Show a section of the menu"
            value={only ?? ""}
            onChange={(e) => {
              setOnly(e.target.value || null);
              toTop();
            }}
          >
            <option value="">Everything</option>
            {menu.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p aria-live="polite" className="sr">
        {groups.reduce((n, g) => n + g.items.length, 0)} items shown
      </p>
      {groups.map((g) => (
        <section key={g.id} className="menu-group" aria-labelledby={`g-${g.id}`}>
          <h2 id={`g-${g.id}`} className="display">
            {g.name}
          </h2>
          <ul className="dishes">
            {g.items.map((it) => (
              <li key={it.id} id={it.id} className="dish">
                <Photo id={it.id} sizes="(max-width: 640px) 45vw, (max-width: 1100px) 30vw, 300px" />
                <h3>{it.name}</h3>
                {it.note && <p>{it.note}</p>}
                <div className="dish-buy">
                  <span className="price">{priceText(it.price)}</span>
                  <AddButton id={it.id} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!groups.length && (
        <p className="nothing">
          Nothing matches “{query}”.{" "}
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setQuery("");
              setOnly(null);
            }}
          >
            Show the whole menu
          </button>
        </p>
      )}
    </>
  );
}

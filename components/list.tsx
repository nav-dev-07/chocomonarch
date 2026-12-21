"use client";
import { useRef } from "react";
import { cardOffer } from "@/lib/offers";
import { high, itemsById, low, priceText } from "@/lib/menu";
import { branches } from "@/lib/site";
import { setQty, useList } from "@/lib/stores";
import { Photo } from "./photo";

export function useTotals() {
  const list = useList();
  const rows = Object.entries(list).flatMap(([id, qty]) => {
    const item = itemsById.get(id);
    return item ? [{ item, qty }] : [];
  });
  return {
    rows,
    count: rows.reduce((s, r) => s + r.qty, 0),
    lo: rows.reduce((s, r) => s + low(r.item.price) * r.qty, 0),
    hi: rows.reduce((s, r) => s + high(r.item.price) * r.qty, 0),
  };
}

const range = (lo: number, hi: number) => priceText(lo === hi ? lo : [lo, hi]);
const money = (n: number) => Math.round(n * 100) / 100;

export function AddButton({ id }: { id: string }) {
  const qty = useList()[id] ?? 0;
  const item = itemsById.get(id)!;
  if (!qty)
    return (
      <button type="button" className="button small" onClick={() => setQty(id, 1)} aria-label={`Add ${item.name} to your list`}>
        Add
      </button>
    );
  return (
    <span className="stepper">
      <button type="button" onClick={() => setQty(id, qty - 1)} aria-label={`One less ${item.name}`}>
        −
      </button>
      <span aria-live="polite">{qty}</span>
      <button type="button" onClick={() => setQty(id, qty + 1)} aria-label={`One more ${item.name}`}>
        +
      </button>
    </span>
  );
}

export function ListDrawer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const { rows, count, lo, hi } = useTotals();
  const pay = 1 - cardOffer.percent / 100;

  return (
    <>
      {count > 0 && (
        <button type="button" className="button list-open" onClick={() => dialog.current?.showModal()}>
          Your list <b>{count}</b>
        </button>
      )}
      <dialog
        ref={dialog}
        className="drawer"
        aria-labelledby="list-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="drawer-in">
          <header>
            <h2 id="list-title">Your list</h2>
            <button type="button" className="text-button" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </header>
          {rows.length === 0 ? (
            <p>Nothing here yet. Add something from the menu.</p>
          ) : (
            <>
              <ul className="drawer-rows">
                {rows.map(({ item }) => (
                  <li key={item.id}>
                    <Photo id={item.id} sizes="64px" />
                    <span className="drawer-name">
                      <strong>{item.name}</strong>
                      <small>{priceText(item.price)}</small>
                    </span>
                    <AddButton id={item.id} />
                  </li>
                ))}
              </ul>
              <dl className="totals">
                <div>
                  <dt>Estimated total</dt>
                  <dd>{range(lo, hi)}</dd>
                </div>
                <div>
                  <dt>With an Emirates Islamic card</dt>
                  <dd>
                    {lo >= cardOffer.minimum
                      ? range(money(lo * pay), money(hi * pay))
                      : `From AED ${cardOffer.minimum}`}
                  </dd>
                </div>
              </dl>
              <p className="fine">This list is for planning. Show it at the counter, or call to order.</p>
              <div className="drawer-calls">
                {branches.map((b) => (
                  <a key={b.id} className="button" href={`tel:${b.tel}`}>
                    Call {b.city}
                  </a>
                ))}
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}

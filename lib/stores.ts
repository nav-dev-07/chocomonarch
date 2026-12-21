"use client";
import { useSyncExternalStore } from "react";

/* ---------- Which chocolate the site is dipped in ---------- */
export const chocolates = ["dark", "milk", "white"] as const;
export type Chocolate = (typeof chocolates)[number];
export const CHOC_KEY = "choc";

const chocListeners = new Set<() => void>();
const readChoc = () => (document.documentElement.dataset.choc as Chocolate) || "dark";

export function useChocolate() {
  return useSyncExternalStore(
    (cb) => (chocListeners.add(cb), () => void chocListeners.delete(cb)),
    readChoc,
    () => "dark" as Chocolate,
  );
}

/** Re-dip the page, flooding outward from the point that was pressed. */
export function dip(next: Chocolate, x: number, y: number) {
  if (next === readChoc()) return;
  const root = document.documentElement;
  const apply = () => {
    root.dataset.choc = next;
    try {
      localStorage.setItem(CHOC_KEY, next);
    } catch {}
    chocListeners.forEach((l) => l());
  };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  root.style.setProperty("--vx", `${x}px`);
  root.style.setProperty("--vy", `${y}px`);
  document.startViewTransition(apply);
}

/* ---------- The visitor's list ---------- */
export type List = Record<string, number>;
const LIST_KEY = "list";
const empty: List = {};
let list: List | null = null;
const listListeners = new Set<() => void>();

function readList(): List {
  if (list) return list;
  try {
    list = JSON.parse(localStorage.getItem(LIST_KEY) || "{}") as List;
  } catch {
    list = {};
  }
  return list;
}

export function setQty(id: string, qty: number) {
  const next = { ...readList() };
  if (qty > 0) next[id] = qty;
  else delete next[id];
  list = next;
  try {
    localStorage.setItem(LIST_KEY, JSON.stringify(next));
  } catch {}
  listListeners.forEach((l) => l());
}

export function useList() {
  return useSyncExternalStore(
    (cb) => (listListeners.add(cb), () => void listListeners.delete(cb)),
    readList,
    () => empty,
  );
}

/* ---------- The time in the UAE (UTC+4, no daylight saving) ---------- */
const minute = () => Math.floor(Date.now() / 60000);

export function useGulfNow() {
  const m = useSyncExternalStore(
    (cb) => {
      const t = setInterval(cb, 10000);
      return () => clearInterval(t);
    },
    minute,
    () => null,
  );
  if (m === null) return null;
  const d = new Date((m + 240) * 60000);
  return {
    day: d.getUTCDay(),
    hour: d.getUTCHours() + d.getUTCMinutes() / 60,
    date: d.toISOString().slice(0, 10),
  };
}

import type { Metadata } from "next";
import { MenuBrowser } from "@/components/menu-browser";

export const metadata: Metadata = {
  title: "Menu",
  description: "Every crêpe, waffle, pancake, shake and hot chocolate at The Choco Monarch, with prices in dirhams.",
};

export default function MenuPage() {
  return (
    <div className="band page light-page menu-page">
      <MenuBrowser />
    </div>
  );
}

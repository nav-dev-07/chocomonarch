"use client";
import type { ComponentProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/menu", "Menu"],
  ["/offers", "Offers"],
  ["/#visit", "Visit"],
];

/** Goes to the hero, also when you are already further down the home page. */
export function HomeLink(props: Omit<ComponentProps<typeof Link>, "href">) {
  const here = usePathname() === "/";
  return <Link {...props} href="/" onClick={here ? () => scrollTo({ top: 0 }) : undefined} />;
}

export function NavLinks() {
  const path = usePathname();
  return (
    <nav aria-label="Main">
      <HomeLink className="nav-home" aria-current={path === "/" ? "page" : undefined}>
        Home
      </HomeLink>
      {links.map(([href, name]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
          {name}
        </Link>
      ))}
    </nav>
  );
}

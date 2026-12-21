import { Dipper } from "./dipper";
import { HomeLink, NavLinks } from "./nav-links";

export function Crown() {
  return (
    <svg className="crown" viewBox="0 0 120 104" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="40" r="6" />
      <circle cx="60" cy="12" r="6" />
      <circle cx="111" cy="40" r="6" />
      <path d="M12 46c7 9 10 18 11 28M13 46c8 14 18 25 29 25 11 0 15-28 18-52 3 24 7 52 18 52 11 0 21-11 29-25M108 46c-7 9-10 18-11 28" />
      <path d="M8 88c24-8 96-12 98 0 2 10-40 13-64 12-16-1-24-6-18-10 6-5 24-5 32-3" />
    </svg>
  );
}

/** Links and chocolates either side of a chocolate seal pressed with the crown. */
export function Header() {
  return (
    <header className="top">
      <NavLinks />
      <HomeLink className="seal" aria-label="The Choco Monarch, home">
        <Crown />
      </HomeLink>
      <Dipper />
    </header>
  );
}

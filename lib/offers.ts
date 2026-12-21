/**
 * Offers shown on the site.
 *
 * `confirmed: true`  means published terms exist (see `source`).
 * `confirmed: false` means only customer reviews mention it. The page then says so.
 * Once the café confirms an offer, fix its details and flip the flag.
 */
export type Offer = {
  id: string;
  title: string;
  summary: string;
  where: string;
  /** 0 = Sunday ... 6 = Saturday, as Date#getDay */
  days: number[];
  /** Hours on a 24h clock, Gulf time */
  from: number;
  to: number;
  confirmed: boolean;
  terms: string[];
  /** Last valid day, YYYY-MM-DD, Gulf time */
  until?: string;
  source: string;
};

export const OPEN = 10;
export const CLOSE = 22;
export const everyDay = [0, 1, 2, 3, 4, 5, 6];

export const cardOffer = { percent: 20, minimum: 50 };

export const offers: Offer[] = [
  {
    id: "emirates-islamic",
    title: "20% off with an Emirates Islamic card",
    summary: "Food and drinks, for every Emirates Islamic cardholder.",
    where: "Dubai and Sharjah",
    days: everyDay,
    from: OPEN,
    to: CLOSE,
    confirmed: true,
    terms: [
      "Minimum spend AED 50",
      "Can't be combined with other offers, discounts or promotions",
      "Valid until 14 July 2027",
    ],
    until: "2027-07-14",
    source: "https://www.emiratesislamic.ae/en/deals/dining/the-choco-monarch",
  },
  {
    id: "happy-hours",
    title: "Happy hours",
    summary: "Special prices from 10 am to 3 pm.",
    where: "Dubai and Sharjah",
    days: everyDay,
    from: 10,
    to: 15,
    confirmed: false,
    terms: ["Ask at the counter what's included"],
    source: "https://wanderlog.com/place/details/2089293",
  },
  {
    id: "ladies-day",
    title: "Ladies' day",
    summary: "A Tuesday offer for ladies.",
    where: "Sharjah",
    days: [2],
    from: OPEN,
    to: CLOSE,
    confirmed: false,
    terms: ["Ask at the counter what's included"],
    source: "https://wanderlog.com/place/details/3026411",
  },
  {
    id: "kids-day",
    title: "Kiddo's day",
    summary: "A Wednesday and Friday offer for kids.",
    where: "Sharjah",
    days: [3, 5],
    from: OPEN,
    to: CLOSE,
    confirmed: false,
    terms: ["Ask at the counter what's included"],
    source: "https://wanderlog.com/place/details/3026411",
  },
  {
    id: "students",
    title: "Student discount",
    summary: "Bring your student ID and ask.",
    where: "Ask your branch",
    days: everyDay,
    from: OPEN,
    to: CLOSE,
    confirmed: false,
    terms: ["Ask at the counter how much you save"],
    source: "https://thechocomonarch.com/aboutus/",
  },
];

export const week = [
  { day: 1, short: "Mon", name: "Monday" },
  { day: 2, short: "Tue", name: "Tuesday" },
  { day: 3, short: "Wed", name: "Wednesday" },
  { day: 4, short: "Thu", name: "Thursday" },
  { day: 5, short: "Fri", name: "Friday" },
  { day: 6, short: "Sat", name: "Saturday" },
  { day: 0, short: "Sun", name: "Sunday" },
];

export function hourLabel(h: number) {
  const whole = Math.floor(h);
  const mins = h % 1 ? ":30" : "";
  return `${whole % 12 || 12}${mins} ${whole >= 12 ? "pm" : "am"}`;
}

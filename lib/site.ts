export type Branch = {
  id: "dubai" | "sharjah";
  city: string;
  place: string;
  address: string;
  phone: string;
  tel: string;
  hours: string;
  hoursNote?: string;
  map: string;
};

export const branches: Branch[] = [
  {
    id: "dubai",
    city: "Dubai",
    place: "Al Ghurair Centre",
    address: "SC-34, 2nd level, Al Rigga Street, Deira",
    phone: "+971 4 255 1183",
    tel: "+97142551183",
    hours: "Every day, 10 am to 10 pm",
    // The mall's page lists midnight closing Fri-Sun; the café's own site says 10 pm.
    hoursNote: "May close later, Friday to Sunday",
    map: "https://www.google.com/maps/search/?api=1&query=The+Choco+Monarch+Al+Ghurair+Centre+Dubai",
  },
  {
    id: "sharjah",
    city: "Sharjah",
    place: "Sharjah Palace Hotel",
    address: "Lobby level, Al Taawun Street, near Sharjah Expo",
    phone: "+971 54 996 1900",
    tel: "+971549961900",
    hours: "Every day, 10 am to 10 pm",
    map: "https://www.google.com/maps/search/?api=1&query=The+Choco+Monarch+Sharjah+Palace+Hotel",
  },
];

export const links = {
  instagram: "https://www.instagram.com/chocomonarchofficial/",
  facebook: "https://www.facebook.com/thechocomonarch/",
  order: "https://thechocomonarch.com/menu/",
  franchise: "https://thechocomonarch.com/franchise/",
};

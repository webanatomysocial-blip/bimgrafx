import type { Office } from "./types";

// Source: reference "Offices" section. Map links are null because the reference pointed them at the home page.
export const offices: readonly Office[] = [
  {
    id: "india",
    region: "India",
    address: "Manjeera Trinity Corporate, Kukatpally, Hyderabad - 500072",
    phone: "+(91) 40 2970 9867",
    email: "bd@bimgrafx.org",
    directionsUrl: null,
  },
  {
    id: "uae",
    region: "UAE",
    address: "1202, Al Ameri Towers, Barsha Heights 566377 , Dubai, UAE",
    phone: "+(971) 4 399 8277",
    email: "middleeast@bimgrafx.org",
    directionsUrl: null,
  },
  {
    id: "usa",
    region: "USA",
    address: "21302 S 188th Pl Queen Creek AZ 85297",
    phone: "+1 (928) 264-6117",
    email: "usa@bimgrafx.org",
    directionsUrl: null,
  },
];

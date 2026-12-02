export type Warplane = {
  rank: number;
  name: string;
  maker: string;
  country: string;
  countryCode: string;
  role: string;
  generation: string;
  /** Calendar year the type entered operational service (source below). */
  serviceYear: number;
  serviceLabel: string;
  /** Short headline fact shown under the year counter. */
  headline: string;
  /** Two-line description shown near the foot of the profile. */
  descriptor: string;
  image: string | null;
  monogram: string;
  audio: string;
  accent: string;
  objectPosition?: string;
};

/**
 * Editorial countdown of the most advanced combat aircraft in operational
 * service in 2026. Not an official scorecard: the order weighs generation,
 * stealth, sensor fusion, multirole reach, fleet impact and combat role.
 * Aircraft still in development (e.g. the B-21 Raider) are excluded.
 */
export const WARPLANES: Warplane[] = [
  {
    rank: 10,
    name: "J-10C",
    maker: "Chengdu",
    country: "China",
    countryCode: "cn",
    role: "Multirole Fighter",
    generation: "4.5 GEN",
    serviceYear: 2006,
    serviceLabel: "Operational 2006",
    headline: "Canard-delta workhorse",
    descriptor:
      "A lightweight, agile multirole fighter and the backbone of modern Chinese and Pakistani air power.",
    image: "portraits/warplanes/10-chengdu-j-10c.jpg",
    monogram: "J10",
    audio: "voiceover/warplanes/10-chengdu-j-10c.mp3",
    accent: "#7DD3FC",
    objectPosition: "50% 50%",
  },
  {
    rank: 9,
    name: "Su-35S",
    maker: "Sukhoi",
    country: "Russia",
    countryCode: "ru",
    role: "Air Superiority",
    generation: "4.5 GEN",
    serviceYear: 2014,
    serviceLabel: "In service 2014",
    headline: "Supermaneuverable Flanker",
    descriptor:
      "A deeply modernised Flanker with thrust-vectoring, canards and a powerful radar; fully operational by 2018.",
    image: "portraits/warplanes/09-sukhoi-su-35.jpg",
    monogram: "SU35",
    audio: "voiceover/warplanes/09-sukhoi-su-35s.mp3",
    accent: "#F87171",
    objectPosition: "50% 50%",
  },
  {
    rank: 8,
    name: "F-15EX Eagle II",
    maker: "Boeing",
    country: "United States",
    countryCode: "us",
    role: "Multirole Strike",
    generation: "4++ GEN",
    serviceYear: 2024,
    serviceLabel: "Operational Jul 2024",
    headline: "Advanced Eagle",
    descriptor:
      "The newest Eagle pairs a proven, long-range airframe with modern avionics and EPAWSS electronic protection.",
    image: "portraits/warplanes/08-boeing-f-15ex-eagle-ii.jpg",
    monogram: "F15",
    audio: "voiceover/warplanes/08-boeing-f-15ex.mp3",
    accent: "#FBBF24",
    objectPosition: "50% 52%",
  },
  {
    rank: 7,
    name: "Typhoon",
    maker: "Eurofighter",
    country: "Multinational",
    countryCode: "eu",
    role: "Multirole Fighter",
    generation: "4.5 GEN",
    serviceYear: 2003,
    serviceLabel: "Operational 2003",
    headline: "European air superiority",
    descriptor:
      "Built by a four-nation consortium and flown from the North Sea to the Middle East; a battle-tested European interceptor.",
    image: "portraits/warplanes/07-eurofighter-typhoon.jpg",
    monogram: "EF2K",
    audio: "voiceover/warplanes/07-eurofighter-typhoon.mp3",
    accent: "#A5B4FC",
    objectPosition: "50% 50%",
  },
  {
    rank: 6,
    name: "Rafale",
    maker: "Dassault",
    country: "France",
    countryCode: "fr",
    role: "Omnirole Fighter",
    generation: "4.5 GEN",
    serviceYear: 2001,
    serviceLabel: "Introduced 2001",
    headline: "Omnirole, any mission",
    descriptor:
      "Air superiority, deep strike, reconnaissance and nuclear deterrence in one carrier-capable aircraft.",
    image: "portraits/warplanes/06-dassault-rafale.jpg",
    monogram: "RAF",
    audio: "voiceover/warplanes/06-dassault-rafale.mp3",
    accent: "#60A5FA",
    objectPosition: "50% 52%",
  },
  {
    rank: 5,
    name: "Su-57",
    maker: "Sukhoi",
    country: "Russia",
    countryCode: "ru",
    role: "Stealth Multirole",
    generation: "5TH GEN",
    serviceYear: 2020,
    serviceLabel: "In service Dec 2020",
    headline: "Russia's first stealth fighter",
    descriptor:
      "Low observability, supercruise and supermaneuverability make this Russia's first operational stealth combat aircraft.",
    image: "portraits/warplanes/05-sukhoi-su-57.jpg",
    monogram: "SU57",
    audio: "voiceover/warplanes/05-sukhoi-su-57.mp3",
    accent: "#FB7185",
    objectPosition: "50% 50%",
  },
  {
    rank: 4,
    name: "J-35",
    maker: "Shenyang",
    country: "China",
    countryCode: "cn",
    role: "Stealth Multirole",
    generation: "5TH GEN",
    serviceYear: 2025,
    serviceLabel: "In service 2025",
    headline: "Carrier stealth, EMALS",
    descriptor:
      "A twin-engine stealth fighter in land and carrier variants; the first fifth-generation type launched by electromagnetic catapult.",
    image: "portraits/warplanes/04-shenyang-j-35.jpg",
    monogram: "J35",
    audio: "voiceover/warplanes/04-shenyang-j-35.mp3",
    accent: "#22D3EE",
    objectPosition: "50% 48%",
  },
  {
    rank: 3,
    name: "J-20",
    maker: "Chengdu",
    country: "China",
    countryCode: "cn",
    role: "Stealth Superiority",
    generation: "5TH GEN",
    serviceYear: 2017,
    serviceLabel: "In service Mar 2017",
    headline: "Mighty Dragon",
    descriptor:
      "An all-weather stealth air-superiority fighter with precision strike; China became the second nation to field stealth fighters.",
    image: "portraits/warplanes/03-chengdu-j-20.jpg",
    monogram: "J20",
    audio: "voiceover/warplanes/03-chengdu-j-20.mp3",
    accent: "#34D399",
    objectPosition: "50% 50%",
  },
  {
    rank: 2,
    name: "F-22 Raptor",
    maker: "Lockheed Martin",
    country: "United States",
    countryCode: "us",
    role: "Stealth Superiority",
    generation: "5TH GEN",
    serviceYear: 2005,
    serviceLabel: "In service Dec 2005",
    headline: "The air-superiority icon",
    descriptor:
      "Stealth, supercruise, thrust vectoring and sensor fusion defined the world's first fifth-generation fighter.",
    image: "portraits/warplanes/02-f-22-raptor.jpg",
    monogram: "F22",
    audio: "voiceover/warplanes/02-lockheed-martin-f-22.mp3",
    accent: "#FCD34D",
    objectPosition: "50% 50%",
  },
  {
    rank: 1,
    name: "F-35 Lightning II",
    maker: "Lockheed Martin",
    country: "United States",
    countryCode: "us",
    role: "Stealth Strike Fighter",
    generation: "5TH GEN",
    serviceYear: 2015,
    serviceLabel: "In service Jul 2015",
    headline: "The most numerous stealth jet",
    descriptor:
      "Three variants, unmatched sensor fusion and the largest stealth fleet in the world — the defining warplane of 2026.",
    image: "portraits/warplanes/01-f-35-lightning-ii.jpg",
    monogram: "F35",
    audio: "voiceover/warplanes/01-lockheed-martin-f-35.mp3",
    accent: "#38BDF8",
    objectPosition: "50% 52%",
  },
];

export const CHAMPION = WARPLANES[WARPLANES.length - 1];

export const DATA_SOURCE =
  "Wikipedia — Fifth-generation fighter; and individual aircraft articles";
export const DATA_URL =
  "https://en.wikipedia.org/wiki/Fifth-generation_fighter";
export const DATA_DATE = "Accessed 21 Nov 2026";
export const METHODOLOGY =
  "Editorial ranking by generation, stealth, sensors, multirole reach and fleet impact";
export const DATA_NOTE =
  "Operational combat aircraft only; development-stage types such as the B-21 Raider are excluded. " +
  "Service years come from the linked Wikipedia articles and their cited sources. " +
  "The order is an editorial judgement, not an official capability score.";

export const TICKER = [
  "F-35 LIGHTNING II",
  "F-22 RAPTOR",
  "J-20 MIGHTY DRAGON",
  "J-35",
  "SU-57 FELON",
  "RAFALE",
  "EUROFIGHTER TYPHOON",
  "F-15EX EAGLE II",
  "SU-35S",
  "J-10C",
];

export const TIMELINE_START = 1995;
export const TIMELINE_END = 2026;

export type LuxuryBike = {
  rank: number;
  name: string;
  brand: string;
  country: string;
  countryCode: string;
  /** Segment shown in the profile chip. */
  type: string;
  /** Approximate ex-showroom price, as displayed in narration/on screen. */
  price: string;
  /** Same price in lakhs (₹100,000) for the animated comparison bar. */
  priceLakhs: number;
  /** Engine or headline technical figure from the cited 2026 list. */
  engine: string;
  /** Power figure or engine family, where the source publishes one. */
  power: string;
  /** null = no exact-model free photo found; a monogram card is rendered. */
  image: string | null;
  monogram: string;
  audio: string;
  accent: string;
  descriptor: string;
  objectPosition?: string;
};

export const LUXURY_BIKES: LuxuryBike[] = [
  {
    rank: 10,
    name: "Challenger Dark Horse",
    brand: "Indian",
    country: "United States",
    countryCode: "us",
    type: "Performance Bagger",
    price: "₹37.14 L",
    priceLakhs: 37.14,
    engine: "PowerPlus",
    power: "Liquid-cooled",
    image: null,
    monogram: "CDH",
    audio: "voiceover/luxury-bikes/10-indian-challenger-dark-horse.mp3",
    accent: "#22C55E",
    descriptor:
      "A performance-focused luxury bagger with a liquid-cooled PowerPlus engine and serious long-distance presence.",
  },
  {
    rank: 9,
    name: "Gold Wing Tour",
    brand: "Honda",
    country: "Japan",
    countryCode: "jp",
    type: "Luxury Tourer",
    price: "₹42.82 L",
    priceLakhs: 42.82,
    engine: "1,833 cc flat-six",
    power: "Flat-six",
    image: "portraits/bikes/09-honda-gold-wing-tour.jpg",
    monogram: "GWT",
    audio: "voiceover/luxury-bikes/09-honda-gold-wing-tour.mp3",
    accent: "#38BDF8",
    descriptor:
      "The flat-six touring icon, with navigation and premium audio, built for effortless cross-country comfort.",
    objectPosition: "50% 54%",
  },
  {
    rank: 8,
    name: "M 1000 XR",
    brand: "BMW",
    country: "Germany",
    countryCode: "de",
    type: "Sport Tourer",
    price: "₹45.00 L+",
    priceLakhs: 45,
    engine: "Inline-four",
    power: "RR-derived",
    image: null,
    monogram: "MXR",
    audio: "voiceover/luxury-bikes/08-bmw-m-1000-xr.mp3",
    accent: "#FACC15",
    descriptor:
      "Superbike performance in an upright touring package — speed and usability in one machine.",
  },
  {
    rank: 7,
    name: "Pursuit Dark Horse",
    brand: "Indian",
    country: "United States",
    countryCode: "us",
    type: "Luxury Tourer",
    price: "₹47.25 L",
    priceLakhs: 47.25,
    engine: "PowerPlus V-twin",
    power: "PowerPlus",
    image: null,
    monogram: "PDH",
    audio: "voiceover/luxury-bikes/07-indian-pursuit-dark-horse.mp3",
    accent: "#A78BFA",
    descriptor:
      "A fully dressed PowerPlus tourer with ride modes and cruise control for relaxed highway miles.",
  },
  {
    rank: 6,
    name: "M 1000 RR",
    brand: "BMW",
    country: "Germany",
    countryCode: "de",
    type: "Superbike",
    price: "₹49–55 L",
    priceLakhs: 55,
    engine: "999 cc",
    power: "212 hp",
    image: "portraits/bikes/06-bmw-m-1000-rr.jpg",
    monogram: "MRR",
    audio: "voiceover/luxury-bikes/06-bmw-m-1000-rr.mp3",
    accent: "#60A5FA",
    descriptor:
      "Aerodynamic winglets and around 212 horsepower make this BMW's most focused road-going superbike.",
    objectPosition: "50% 54%",
  },
  {
    rank: 5,
    name: "CVO Road Glide",
    brand: "Harley-Davidson",
    country: "United States",
    countryCode: "us",
    type: "Custom Touring",
    price: "₹67.37 L",
    priceLakhs: 67.37,
    engine: "Milwaukee-Eight",
    power: "V-twin",
    image: null,
    monogram: "CVO",
    audio: "voiceover/luxury-bikes/05-harley-davidson-cvo-road-glide.mp3",
    accent: "#FB7185",
    descriptor:
      "Factory-custom touring with exclusive paint, premium infotainment and a Milwaukee-Eight V-twin.",
  },
  {
    rank: 4,
    name: "Roadmaster Elite",
    brand: "Indian",
    country: "United States",
    countryCode: "us",
    type: "Luxury Tourer",
    price: "₹71.82 L",
    priceLakhs: 71.82,
    engine: "1,890 cc",
    power: "Thunderstroke",
    image: null,
    monogram: "RE",
    audio: "voiceover/luxury-bikes/04-indian-roadmaster-elite.mp3",
    accent: "#34D399",
    descriptor:
      "Hand-painted finishes, heated seats and a torquey Thunderstroke engine — American touring at its most opulent.",
  },
  {
    rank: 3,
    name: "Ninja H2R",
    brand: "Kawasaki",
    country: "Japan",
    countryCode: "jp",
    type: "Track-Only Hyperbike",
    price: "₹79.90 L",
    priceLakhs: 79.9,
    engine: "998 cc supercharged",
    power: "300+ hp",
    image: "portraits/bikes/03-kawasaki-ninja-h2r.jpg",
    monogram: "H2R",
    audio: "voiceover/luxury-bikes/03-kawasaki-ninja-h2r.mp3",
    accent: "#F472B6",
    descriptor:
      "A supercharged, track-only hypersport with over 300 horsepower and carbon-fiber winglets.",
    objectPosition: "50% 52%",
  },
  {
    rank: 2,
    name: "Panigale V4 R",
    brand: "Ducati",
    country: "Italy",
    countryCode: "it",
    type: "Homologation Superbike",
    price: "₹84.99 L",
    priceLakhs: 84.99,
    engine: "998 cc V4",
    power: "221 hp",
    image: "portraits/bikes/02-ducati-panigale-v4-r.jpg",
    monogram: "V4R",
    audio: "voiceover/luxury-bikes/02-ducati-panigale-v4-r.mp3",
    accent: "#EF4444",
    descriptor:
      "World Superbike homologation engineering and a screaming 998 cc V-four, the closest thing to a race bike for the road.",
    objectPosition: "50% 54%",
  },
  {
    rank: 1,
    name: "Superleggera V4",
    brand: "Ducati",
    country: "Italy",
    countryCode: "it",
    type: "Limited Edition Hyperbike",
    price: "₹1.26–1.33 Cr",
    priceLakhs: 133,
    engine: "998 cc V4",
    power: "224 hp",
    image: null,
    monogram: "SL4",
    audio: "voiceover/luxury-bikes/01-ducati-superleggera-v4.mp3",
    accent: "#FB923C",
    descriptor:
      "Extensive carbon fiber, limited production and around 224 horsepower — the most expensive bike on this 2026 list.",
  },
];

export const MAX_PRICE = Math.max(...LUXURY_BIKES.map((bike) => bike.priceLakhs));
export const CHAMPION = LUXURY_BIKES[LUXURY_BIKES.length - 1];

export const DATA_SOURCE =
  "Business APAC — The 10 Most Expensive Bikes in India [Updated 2026]";
export const DATA_URL = "https://www.businessapac.com/most-expensive-bikes-in-india/";
export const DATA_DATE = "Accessed 20 Nov 2026";
export const DATA_NOTE =
  "Ranked by approximate ex-showroom price; the upper end is used when a range is published. Prices vary with import duties and model-year updates.";

export const TICKER = [
  "SUPERLEGGERA V4",
  "PANIGALE V4 R",
  "NINJA H2R",
  "ROADMASTER ELITE",
  "CVO ROAD GLIDE",
  "M 1000 RR",
  "PURSUIT",
  "GOLD WING",
  "CHALLENGER",
];

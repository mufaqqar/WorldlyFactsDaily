export type LuxuryCar = {
  rank: number;
  name: string;
  brand: string;
  country: string;
  countryCode: string;
  /** Body/style category shown in the profile. */
  type: string;
  /** Starting or representative price, for display. */
  price: string;
  /** Curated prestige / fame score out of 100. */
  score: number;
  horsepower: number;
  /** 0–60 mph (or 0–100 km/h where noted). */
  zeroToSixty: string;
  image: string;
  audio: string;
  accent: string;
  descriptor: string;
  objectPosition?: string;
};

export const LUXURY_CARS: LuxuryCar[] = [
  {
    rank: 10,
    name: "Continental GT",
    brand: "Bentley",
    country: "United Kingdom",
    countryCode: "gb",
    type: "Grand Tourer",
    price: "$245K",
    score: 91,
    horsepower: 771,
    zeroToSixty: "3.1s",
    image: "cars/10-bentley-continental-gt.jpg",
    audio: "voiceover/luxury-cars/10-bentley-continental-gt.mp3",
    accent: "#22C55E",
    descriptor:
      "Handcrafted British grand touring, pairing twin-turbo power with unmistakable road presence.",
    objectPosition: "50% 52%",
  },
  {
    rank: 9,
    name: "DB12",
    brand: "Aston Martin",
    country: "United Kingdom",
    countryCode: "gb",
    type: "Super Tourer",
    price: "$250K",
    score: 92,
    horsepower: 671,
    zeroToSixty: "3.5s",
    image: "cars/09-aston-martin-db12.jpg",
    audio: "voiceover/luxury-cars/09-aston-martin-db12.mp3",
    accent: "#38BDF8",
    descriptor:
      "The world's first super tourer — cinematic style, a V8 heartbeat, and Bond-level charisma.",
    objectPosition: "50% 54%",
  },
  {
    rank: 8,
    name: "911 Turbo S",
    brand: "Porsche",
    country: "Germany",
    countryCode: "de",
    type: "Sports Car",
    price: "$230K",
    score: 93,
    horsepower: 640,
    zeroToSixty: "2.6s",
    image: "cars/08-porsche-911-turbo-s.jpg",
    audio: "voiceover/luxury-cars/08-porsche-911-turbo-s.mp3",
    accent: "#FACC15",
    descriptor:
      "An everyday supercar icon — devastatingly quick, impeccably engineered, and endlessly usable.",
    objectPosition: "50% 54%",
  },
  {
    rank: 7,
    name: "Maybach S 680",
    brand: "Mercedes-Maybach",
    country: "Germany",
    countryCode: "de",
    type: "Ultra-Luxury Sedan",
    price: "$235K",
    score: 94,
    horsepower: 621,
    zeroToSixty: "4.4s",
    image: "cars/07-mercedes-maybach-s680.jpg",
    audio: "voiceover/luxury-cars/07-mercedes-maybach-s680.mp3",
    accent: "#A78BFA",
    descriptor:
      "First-class travel on four wheels — a V12 sanctuary of silence, leather, and effortless authority.",
    objectPosition: "50% 52%",
  },
  {
    rank: 6,
    name: "750S",
    brand: "McLaren",
    country: "United Kingdom",
    countryCode: "gb",
    type: "Supercar",
    price: "$330K",
    score: 95,
    horsepower: 740,
    zeroToSixty: "2.7s",
    image: "cars/06-mclaren-750s.jpg",
    audio: "voiceover/luxury-cars/06-mclaren-750s.mp3",
    accent: "#FB7185",
    descriptor:
      "Lighter, sharper, faster — a carbon-fiber scalpel built for pure, unfiltered driver engagement.",
    objectPosition: "50% 54%",
  },
  {
    rank: 5,
    name: "Revuelto",
    brand: "Lamborghini",
    country: "Italy",
    countryCode: "it",
    type: "Hybrid Supercar",
    price: "$608K",
    score: 96,
    horsepower: 1001,
    zeroToSixty: "2.5s",
    image: "cars/05-lamborghini-revuelto.jpg",
    audio: "voiceover/luxury-cars/05-lamborghini-revuelto.mp3",
    accent: "#F59E0B",
    descriptor:
      "A thousand-horsepower V12 hybrid — outrageous theatre wrapped in razor-edged Italian drama.",
    objectPosition: "50% 54%",
  },
  {
    rank: 4,
    name: "SF90 Stradale",
    brand: "Ferrari",
    country: "Italy",
    countryCode: "it",
    type: "Hybrid Supercar",
    price: "$525K",
    score: 97,
    horsepower: 986,
    zeroToSixty: "2.5s",
    image: "cars/04-ferrari-sf90-stradale.jpg",
    audio: "voiceover/luxury-cars/04-ferrari-sf90-stradale.mp3",
    accent: "#EF4444",
    descriptor:
      "Ferrari's electrified flagship — Formula 1 technology distilled into a road-going masterpiece.",
    objectPosition: "50% 54%",
  },
  {
    rank: 3,
    name: "Huayra",
    brand: "Pagani",
    country: "Italy",
    countryCode: "it",
    type: "Hypercar",
    price: "$3.4M",
    score: 98,
    horsepower: 791,
    zeroToSixty: "2.8s",
    image: "cars/03-pagani-huayra.jpg",
    audio: "voiceover/luxury-cars/03-pagani-huayra.mp3",
    accent: "#60A5FA",
    descriptor:
      "Rolling sculpture — every bolt, stitch, and curve crafted as functional automotive art.",
    objectPosition: "50% 54%",
  },
  {
    rank: 2,
    name: "Chiron Super Sport",
    brand: "Bugatti",
    country: "France",
    countryCode: "fr",
    type: "Hypercar",
    price: "$3.9M",
    score: 99,
    horsepower: 1578,
    zeroToSixty: "2.4s",
    image: "cars/02-bugatti-chiron-super-sport.jpg",
    audio: "voiceover/luxury-cars/02-bugatti-chiron-super-sport.mp3",
    accent: "#3B82F6",
    descriptor:
      "A quad-turbo W16 monument to speed — engineered to chase horizons few machines can imagine.",
    objectPosition: "50% 54%",
  },
  {
    rank: 1,
    name: "Phantom",
    brand: "Rolls-Royce",
    country: "United Kingdom",
    countryCode: "gb",
    type: "Ultra-Luxury Sedan",
    price: "$500K",
    score: 100,
    horsepower: 563,
    zeroToSixty: "5.1s",
    image: "cars/01-rolls-royce-phantom.jpg",
    audio: "voiceover/luxury-cars/01-rolls-royce-phantom.mp3",
    accent: "#E5E7EB",
    descriptor:
      "The pinnacle of automotive luxury — a silent, bespoke sanctuary and the world's most famous car.",
    objectPosition: "50% 52%",
  },
];

export const TOP_SCORE = Math.max(...LUXURY_CARS.map((car) => car.score));

export const DATA_SOURCE = "Editorial luxury car ranking";
export const DATA_DATE = "2026 edition";
export const DATA_NOTE =
  "Curated top 10 by fame, prestige, and cultural impact";

export type Mansion = {
  rank: number;
  name: string;
  category: string;
  /** Headline figure converted to millions of US dollars for the scale bar. */
  price: number;
  /** Exact display form of the figure as reported. */
  priceLabel: string;
  year: string;
  venue: string;
  highlight: string;
  /** null = no freely licensed image found; a typographic card is rendered. */
  image: string | null;
  monogram: string;
  audio: string;
  accent: string;
  descriptor: string;
  sourceName: string;
  sourceUrl: string;
};

/**
 * One headline price per private residence — a completed sale, an agreed deal
 * or a published valuation — ranked in nominal US dollars. Foreign figures are
 * approximate conversions at the reported date. Not inflation-adjusted.
 */
export const MANSIONS: Mansion[] = [
  {
    rank: 10,
    name: "Billionaire",
    category: "Mega-mansion",
    price: 94,
    priceLabel: "$94M",
    year: "2019",
    venue: "Bel Air, Los Angeles",
    highlight: "12 BEDROOMS · BOWLING ALLEY · 360-INCH TV",
    image: null,
    monogram: "B",
    audio: "voiceover/billionaire-mansions/10-billionaire.mp3",
    accent: "#60A5FA",
    descriptor:
      "Bruce Makowsky listed Billionaire for 250 million dollars in 2017, but it sold for 94 million in 2019 after a series of price cuts.",
    sourceName: "Billionaire (Los Angeles) · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Billionaire_(Los_Angeles)",
  },
  {
    rank: 9,
    name: "Casa Encantada",
    category: "Estate",
    price: 130,
    priceLabel: "$130M",
    year: "2026",
    venue: "Bel Air, Los Angeles",
    highlight: "1938 NEOCLASSICAL · TWO US RECORDS",
    image: null,
    monogram: "CE",
    audio: "voiceover/billionaire-mansions/09-casa-encantada.mp3",
    accent: "#F472B6",
    descriptor:
      "Peter Thiel bought Casa Encantada for 130 million dollars at a July 2026 foreclosure auction. The 1938 estate had set US sale records twice.",
    sourceName: "Casa Encantada · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Casa_Encantada",
  },
  {
    rank: 8,
    name: "Capital Hill Residence",
    category: "Hillside villa",
    price: 140,
    priceLabel: "$140M",
    year: "2012",
    venue: "Barvikha, Moscow",
    highlight: "ZAHA HADID'S ONLY PRIVATE HOUSE",
    image: null,
    monogram: "CH",
    audio: "voiceover/billionaire-mansions/08-capital-hill-residence.mp3",
    accent: "#C084FC",
    descriptor:
      "Designed by Zaha Hadid for developer Vladislav Doronin, this four-floor villa outside Moscow is estimated to have cost 140 million dollars.",
    sourceName: "Capital Hill Residence · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Capital_Hill_Residence",
  },
  {
    rank: 7,
    name: "The One",
    category: "Compound",
    price: 141,
    priceLabel: "$141M",
    year: "2022",
    venue: "Bel Air, Los Angeles",
    highlight: "105,000 SQ FT · 21 BEDROOMS · 5 POOLS",
    image: "images/billionaire-mansions/07-the-one.jpg",
    monogram: "01",
    audio: "voiceover/billionaire-mansions/07-the-one.mp3",
    accent: "#A3E635",
    descriptor:
      "Nile Niami asked 500 million dollars for The One. After bankruptcy it sold at auction for 126 million plus commission, about 141 million total.",
    sourceName: "The One (Los Angeles) · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/The_One_(Los_Angeles)",
  },
  {
    rank: 6,
    name: "The Holme",
    category: "Mansion",
    price: 250,
    priceLabel: "~$250M (£190M)",
    year: "2026",
    venue: "Regent's Park, London",
    highlight: "SOLD AGAIN IN JUNE 2026",
    image: "images/billionaire-mansions/06-the-holme.jpg",
    monogram: "TH",
    audio: "voiceover/billionaire-mansions/06-the-holme.mp3",
    accent: "#34D399",
    descriptor:
      "The Holme by Regent's Park sold for about 190 million pounds in June 2026 to Emirati developer Abbas Sajwani, 18 months after its last sale.",
    sourceName: "The Holme · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/The_Holme",
  },
  {
    rank: 5,
    name: "2–8a Rutland Gate",
    category: "Townhouse",
    price: 260,
    priceLabel: "~$260M (£210M)",
    year: "2020",
    venue: "Knightsbridge, London",
    highlight: "UK RECORD · 45 BEDROOMS · EMPTY",
    image: "images/billionaire-mansions/05-rutland-gate.jpg",
    monogram: "2–8",
    audio: "voiceover/billionaire-mansions/05-rutland-gate.mp3",
    accent: "#FBBF24",
    descriptor:
      "2–8a Rutland Gate sold for 210 million pounds in 2020, the most expensive house ever sold in the UK. It has 45 bedrooms and has stood empty since 2015.",
    sourceName: "2–8a Rutland Gate · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/2%E2%80%938a_Rutland_Gate",
  },
  {
    rank: 4,
    name: "Witanhurst",
    category: "Mansion",
    price: 450,
    priceLabel: "$450M",
    year: "2008",
    venue: "Highgate, North London",
    highlight: "LONDON'S SECOND-LARGEST PRIVATE HOME",
    image: "images/billionaire-mansions/04-witanhurst.jpg",
    monogram: "W",
    audio: "voiceover/billionaire-mansions/04-witanhurst.mp3",
    accent: "#22D3EE",
    descriptor:
      "Witanhurst, bought by the family of Russian billionaire Andrey Guryev in 2008, is reported to be worth 450 million dollars after a vast basement extension.",
    sourceName: "Witanhurst · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Witanhurst",
  },
  {
    rank: 3,
    name: "Fair Field",
    category: "Estate",
    price: 500,
    priceLabel: "~$500M",
    year: "2014",
    venue: "Sagaponack, New York",
    highlight: "110,000 SQ FT · 29 BEDROOMS",
    image: "images/billionaire-mansions/03-fair-field.jpg",
    monogram: "FF",
    audio: "voiceover/billionaire-mansions/03-fair-field.mp3",
    accent: "#FB923C",
    descriptor:
      "Ira Rennert's Fair Field in Sagaponack has 110,000 square feet and was valued for tax purposes between 267 and 500 million dollars.",
    sourceName: "Fair Field · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Fair_Field",
  },
  {
    rank: 2,
    name: "Villa La Léopolda",
    category: "Villa",
    price: 600,
    priceLabel: "~$600M (€389M)",
    year: "2008",
    venue: "Villefranche-sur-Mer, France",
    highlight: "DEAL ABANDONED · 18-ACRE ESTATE",
    image: "images/billionaire-mansions/02-villa-leopolda.jpg",
    monogram: "VL",
    audio: "voiceover/billionaire-mansions/02-villa-leopolda.mp3",
    accent: "#F9A8D4",
    descriptor:
      "Lily Safra agreed to sell Villa La Léopolda to Mikhail Prokhorov for 370 million euros plus 19.5 million for furniture in 2008. The deal collapsed.",
    sourceName: "Villa La Léopolda · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Villa_La_L%C3%A9opolda",
  },
  {
    rank: 1,
    name: "Antilia",
    category: "Skyscraper home",
    price: 4600,
    priceLabel: "$4.6B",
    year: "2023",
    venue: "Mumbai, India",
    highlight: "27 FLOORS · 168-CAR GARAGE · SNOW ROOM",
    image: "images/billionaire-mansions/01-antilia.jpg",
    monogram: "A",
    audio: "voiceover/billionaire-mansions/01-antilia.mp3",
    accent: "#F5B942",
    descriptor:
      "Mukesh Ambani's 27-storey Antilia cost nearly 2 billion dollars to build and was valued at 4.6 billion in 2023. It even has a snow room.",
    sourceName: "Antilia (building) · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Antilia_(building)",
  },
];

export const CHAMPION = MANSIONS[MANSIONS.length - 1];
export const DATA_DATE = "as of 25 Nov 2026";
export const DATA_SOURCE =
  "Wikipedia articles citing Forbes, Reuters, BBC, The Guardian, The New Yorker, court filings and auction records";
export const DATA_URL = "https://en.wikipedia.org/wiki/Antilia_(building)";
export const DATA_NOTE =
  "Headline price per residence: completed sale, agreed deal or published valuation. Foreign figures converted approximately to nominal US dollars; not inflation-adjusted.";
export const METHOD =
  "One headline price per mansion, ranked in nominal US dollars — sale, agreed deal or published valuation.";

export const TICKER = [
  "ANTILIA $4.6B",
  "LEOPOLDA ~$600M",
  "FAIR FIELD $500M",
  "WITANHURST $450M",
  "RUTLAND ~$260M",
  "THE HOLME ~$250M",
  "THE ONE $141M",
  "CAPITAL HILL $140M",
  "CASA $130M",
  "BILLIONAIRE $94M",
];

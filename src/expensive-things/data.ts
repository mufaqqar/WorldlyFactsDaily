export type Thing = {
  rank: number;
  name: string;
  category: string;
  /** Reported sale price in millions of US dollars. */
  price: number;
  /** Exact display form of the price as reported. */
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
 * One verified record-holder per category, ranked by the highest publicly
 * reported price paid for a single object. Estimates and disputed private
 * sales are excluded; prices are nominal (not inflation-adjusted).
 */
export const THINGS: Thing[] = [
  {
    rank: 10,
    name: "British Guiana 1c Magenta",
    category: "Postage stamp",
    price: 9.48,
    priceLabel: "$9.48M",
    year: "2014",
    venue: "Private sale",
    highlight: "ONLY COPY KNOWN · 1856 ISSUE",
    image: "images/expensive-things/10-british-guiana-stamp.jpg",
    monogram: "1¢",
    audio: "voiceover/expensive-things/10-british-guiana-stamp.mp3",
    accent: "#C084FC",
    descriptor:
      "Issued in 1856, this is the only example known to exist. Collector Stuart Weitzman paid 9.48 million dollars in 2014.",
    sourceName: "British Guiana 1c magenta · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/British_Guiana_1c_magenta",
  },
  {
    rank: 9,
    name: "Le Violon d'Ingres",
    category: "Photograph",
    price: 12.4,
    priceLabel: "$12.4M",
    year: "2022",
    venue: "Christie's, New York",
    highlight: "WORLD AUCTION RECORD · MAN RAY",
    image: "images/expensive-things/09-le-violon-dingres.png",
    monogram: "MR",
    audio: "voiceover/expensive-things/09-le-violon-dingres.mp3",
    accent: "#F472B6",
    descriptor:
      "Man Ray's 1924 photograph of Kiki de Montparnasse sold for 12.4 million dollars at Christie's New York in May 2022.",
    sourceName: "List of most expensive photographs · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/List_of_most_expensive_photographs",
  },
  {
    rank: 8,
    name: "Lady Blunt Stradivarius",
    category: "Musical instrument",
    price: 15.9,
    priceLabel: "$15.9M",
    year: "2011",
    venue: "Tarisio Auctions",
    highlight: "1721 VIOLIN · EARTHQUAKE RELIEF",
    image: "images/expensive-things/08-lady-blunt.jpg",
    monogram: "LB",
    audio: "voiceover/expensive-things/08-lady-blunt.mp3",
    accent: "#FB923C",
    descriptor:
      "Built by Antonio Stradivari in 1721, this near-pristine violin raised 15.9 million dollars for Japan's 2011 tsunami relief fund.",
    sourceName: "Lady Blunt Stradivarius · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Lady_Blunt_Stradivarius",
  },
  {
    rank: 7,
    name: "1933 Double Eagle",
    category: "Gold coin",
    price: 18.87,
    priceLabel: "$18.87M",
    year: "2021",
    venue: "Sotheby's, New York",
    highlight: "ONE PRIVATELY OWNED · 13 SURVIVE",
    image: "images/expensive-things/07-1933-double-eagle.jpg",
    monogram: "$20",
    audio: "voiceover/expensive-things/07-1933-double-eagle.mp3",
    accent: "#FBBF24",
    descriptor:
      "Struck but never circulated, the only privately owned 1933 double eagle brought 18.87 million dollars at Sotheby's in June 2021.",
    sourceName: "1933 double eagle · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/1933_double_eagle",
  },
  {
    rank: 6,
    name: "Babe Ruth's Called Shot Jersey",
    category: "Sports memorabilia",
    price: 24.12,
    priceLabel: "$24.12M",
    year: "2024",
    venue: "Heritage Auctions",
    highlight: "1932 WORLD SERIES · RECORD",
    image: null,
    monogram: "BR",
    audio: "voiceover/expensive-things/06-babe-ruth-jersey.mp3",
    accent: "#60A5FA",
    descriptor:
      "The jersey linked to Babe Ruth's famous 1932 called shot sold for 24.12 million dollars in 2024, a record for a sports collectible.",
    sourceName: "List of most valuable celebrity memorabilia · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/List_of_most_valuable_celebrity_memorabilia",
  },
  {
    rank: 5,
    name: "Codex Leicester",
    category: "Manuscript",
    price: 30.8,
    priceLabel: "$30.8M",
    year: "1994",
    venue: "Christie's, New York",
    highlight: "LEONARDO'S NOTEBOOK · BILL GATES",
    image: "images/expensive-things/05-codex-leicester.jpg",
    monogram: "LV",
    audio: "voiceover/expensive-things/05-codex-leicester.mp3",
    accent: "#34D399",
    descriptor:
      "Leonardo da Vinci's scientific notebook, written in his own hand, was bought by Bill Gates for 30.8 million dollars in November 1994.",
    sourceName: "Codex Leicester · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Codex_Leicester",
  },
  {
    rank: 4,
    name: "Grandmaster Chime 6300A",
    category: "Wristwatch",
    price: 31.19,
    priceLabel: "$31.19M",
    year: "2019",
    venue: "Christie's, Geneva",
    highlight: "ONLY WATCH · 31 MILLION CHF",
    image: null,
    monogram: "PP",
    audio: "voiceover/expensive-things/04-grandmaster-chime.mp3",
    accent: "#22D3EE",
    descriptor:
      "The Patek Philippe Grandmaster Chime fetched 31.19 million dollars at Christie's Only Watch charity auction in Geneva in 2019.",
    sourceName: "List of most expensive watches sold at auction · Wikipedia",
    sourceUrl:
      "https://en.wikipedia.org/wiki/List_of_most_expensive_watches_sold_at_auction",
  },
  {
    rank: 3,
    name: "The Pink Star",
    category: "Diamond",
    price: 71.2,
    priceLabel: "$71.2M",
    year: "2017",
    venue: "Sotheby's, Hong Kong",
    highlight: "59.60 CARATS · FANCY VIVID PINK",
    image: null,
    monogram: "PS",
    audio: "voiceover/expensive-things/03-pink-star.mp3",
    accent: "#F9A8D4",
    descriptor:
      "A 59.60 carat fancy vivid pink diamond mined in South Africa, bought by Chow Tai Fook for 71.2 million dollars in Hong Kong in 2017.",
    sourceName: "Pink Star (diamond) · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Pink_Star_(diamond)",
  },
  {
    rank: 2,
    name: "Mercedes 300 SLR Uhlenhaut",
    category: "Car",
    price: 143,
    priceLabel: "$143M",
    year: "2022",
    venue: "RM Sotheby's · Private sale",
    highlight: "€135M · ONLY TWO BUILT",
    image: "images/expensive-things/02-mercedes-300-slr.jpg",
    monogram: "SLR",
    audio: "voiceover/expensive-things/02-mercedes-300-slr.mp3",
    accent: "#A3E635",
    descriptor:
      "Mercedes-Benz sold one of only two Uhlenhaut Coupés for 135 million euros, roughly 143 million dollars, at its museum in May 2022.",
    sourceName: "Mercedes-Benz 300 SLR · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/Mercedes-Benz_300_SLR",
  },
  {
    rank: 1,
    name: "Salvator Mundi",
    category: "Painting",
    price: 450.3,
    priceLabel: "$450.3M",
    year: "2017",
    venue: "Christie's, New York",
    highlight: "ATTRIBUTED TO LEONARDO · DISPUTED",
    image: "images/expensive-things/01-salvator-mundi.jpg",
    monogram: "SM",
    audio: "voiceover/expensive-things/01-salvator-mundi.mp3",
    accent: "#F5B942",
    descriptor:
      "Attributed to Leonardo da Vinci, though disputed by some scholars, this painting sold through Christie's for 450.3 million dollars in 2017.",
    sourceName: "List of most expensive paintings · Wikipedia",
    sourceUrl: "https://en.wikipedia.org/wiki/List_of_most_expensive_paintings",
  },
];

export const CHAMPION = THINGS[THINGS.length - 1];
export const DATA_DATE = "as of 24 Nov 2026";
export const DATA_SOURCE =
  "Wikipedia lists of most expensive items by category, citing Christie's, Sotheby's, RM Sotheby's, Heritage Auctions, Tarisio and Phillips";
export const DATA_URL =
  "https://en.wikipedia.org/wiki/Lists_of_most_expensive_items_by_category";
export const DATA_NOTE =
  "Highest reported price for one object per category; nominal US dollars, not inflation-adjusted. Estimates and unverified sales excluded.";
export const METHOD =
  "One record holder per category, ranked by the highest verified sale price ever reported.";

export const TICKER = [
  "SALVATOR $450.3M",
  "SLR $143M",
  "PINK STAR $71.2M",
  "CHIME $31.19M",
  "CODEX $30.8M",
  "RUTH $24.12M",
  "EAGLE $18.87M",
  "LADY BLUNT $15.9M",
  "MAN RAY $12.4M",
  "STAMP $9.48M",
];

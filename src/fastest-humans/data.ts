export type Athlete = {
  rank: number;
  name: string;
  country: string;
  countryCode: string;
  /** Fastest wind-legal 100 m time, in seconds. */
  time: number;
  /** Wind reading (m/s) for the performance below. */
  wind: string;
  date: string;
  venue: string;
  highlight: string;
  /** null = no freely licensed portrait found; a monogram card is rendered. */
  image: string | null;
  monogram: string;
  audio: string;
  accent: string;
  descriptor: string;
};

export const ATHLETES: Athlete[] = [
  {
    rank: 10,
    name: "Ferdinand Omanyala",
    country: "Kenya",
    countryCode: "ke",
    time: 9.77,
    wind: "+1.2 m/s",
    date: "18 Sep 2021",
    venue: "Nairobi, Kenya",
    highlight: "AFRICAN RECORD · NAIROBI 2021",
    image: "portraits/fastest-humans/10-ferdinand-omanyala.jpg",
    monogram: "FO",
    audio: "voiceover/fastest-humans/10-ferdinand-omanyala.mp3",
    accent: "#34D399",
    descriptor:
      "Africa's fastest man clocked 9.77 at altitude in Nairobi — a mark that still stands as the continental record.",
  },
  {
    rank: 9,
    name: "Fred Kerley",
    country: "United States",
    countryCode: "us",
    time: 9.76,
    wind: "+1.4 m/s",
    date: "24 Jun 2022",
    venue: "Eugene, USA",
    highlight: "TOKYO OLYMPIC SILVER · 9.76 IN 2022",
    image: "portraits/fastest-humans/09-fred-kerley.jpg",
    monogram: "FK",
    audio: "voiceover/fastest-humans/09-fred-kerley.mp3",
    accent: "#F472B6",
    descriptor:
      "An Olympic 100 m silver medallist who proved his speed with 9.76 on home soil in Eugene.",
  },
  {
    rank: 8,
    name: "Trayvon Bromell",
    country: "United States",
    countryCode: "us",
    time: 9.76,
    wind: "+1.2 m/s",
    date: "18 Sep 2021",
    venue: "Nairobi, Kenya",
    highlight: "9.76 AT ALTITUDE · NAIROBI 2021",
    image: "portraits/fastest-humans/08-trayvon-bromell.jpg",
    monogram: "TB",
    audio: "voiceover/fastest-humans/08-trayvon-bromell.mp3",
    accent: "#A78BFA",
    descriptor:
      "The American speedster matched 9.76 at the same Nairobi meeting, a personal best set above 1,000 metres of altitude.",
  },
  {
    rank: 7,
    name: "Christian Coleman",
    country: "United States",
    countryCode: "us",
    time: 9.76,
    wind: "+0.6 m/s",
    date: "28 Sep 2019",
    venue: "Doha, Qatar",
    highlight: "2019 WORLD CHAMPION · 60 M WORLD RECORD",
    image: null,
    monogram: "CC",
    audio: "voiceover/fastest-humans/07-christian-coleman.mp3",
    accent: "#60A5FA",
    descriptor:
      "The fastest starter in the game owns the 60 metre world record and a 9.76 clocking from Doha.",
  },
  {
    rank: 6,
    name: "Kishane Thompson",
    country: "Jamaica",
    countryCode: "jm",
    time: 9.75,
    wind: "+0.8 m/s",
    date: "27 Jun 2025",
    venue: "Kingston, Jamaica",
    highlight: "OLYMPIC SILVER · KINGSTON 2025",
    image: "portraits/fastest-humans/06-kishane-thompson.jpg",
    monogram: "KT",
    audio: "voiceover/fastest-humans/06-kishane-thompson.mp3",
    accent: "#FBBF24",
    descriptor:
      "Paris Olympic silver medallist who pushed his personal best to 9.75 in front of a home crowd in Kingston.",
  },
  {
    rank: 5,
    name: "Justin Gatlin",
    country: "United States",
    countryCode: "us",
    time: 9.74,
    wind: "+0.9 m/s",
    date: "15 May 2015",
    venue: "Doha, Qatar",
    highlight: "2017 WORLD CHAMPION · 9.74 AT 33",
    image: "portraits/fastest-humans/05-justin-gatlin.jpg",
    monogram: "JG",
    audio: "voiceover/fastest-humans/05-justin-gatlin.mp3",
    accent: "#FB7185",
    descriptor:
      "At thirty-three, Gatlin ran the fastest 100 metres of his life, then became world champion two years later.",
  },
  {
    rank: 4,
    name: "Asafa Powell",
    country: "Jamaica",
    countryCode: "jm",
    time: 9.72,
    wind: "+0.2 m/s",
    date: "02 Sep 2008",
    venue: "Lausanne, Switzerland",
    highlight: "FORMER WORLD RECORD HOLDER",
    image: "portraits/fastest-humans/04-asafa-powell.jpg",
    monogram: "AP",
    audio: "voiceover/fastest-humans/04-asafa-powell.mp3",
    accent: "#38BDF8",
    descriptor:
      "The Jamaican who once owned the world record lowered his best to 9.72 in Lausanne.",
  },
  {
    rank: 3,
    name: "Yohan Blake",
    country: "Jamaica",
    countryCode: "jm",
    time: 9.69,
    wind: "−0.1 m/s",
    date: "23 Aug 2012",
    venue: "Lausanne, Switzerland",
    highlight: "9.69 INTO A HEADWIND · 2012",
    image: "portraits/fastest-humans/03-yohan-blake.jpg",
    monogram: "YB",
    audio: "voiceover/fastest-humans/03-yohan-blake.mp3",
    accent: "#22D3EE",
    descriptor:
      "Blake matched the second-fastest time in history, and did it running into a slight headwind.",
  },
  {
    rank: 2,
    name: "Tyson Gay",
    country: "United States",
    countryCode: "us",
    time: 9.69,
    wind: "+2.0 m/s",
    date: "20 Sep 2009",
    venue: "Shanghai, China",
    highlight: "AMERICAN RECORD · SHANGHAI 2009",
    image: "portraits/fastest-humans/02-tyson-gay.jpg",
    monogram: "TG",
    audio: "voiceover/fastest-humans/02-tyson-gay.mp3",
    accent: "#F59E0B",
    descriptor:
      "The fastest American in history hit 9.69 in Shanghai with the maximum legal wind of 2.0 metres per second.",
  },
  {
    rank: 1,
    name: "Usain Bolt",
    country: "Jamaica",
    countryCode: "jm",
    time: 9.58,
    wind: "+0.9 m/s",
    date: "16 Aug 2009",
    venue: "Berlin, Germany",
    highlight: "WORLD RECORD · BERLIN 2009",
    image: "portraits/fastest-humans/01-usain-bolt.jpg",
    monogram: "UB",
    audio: "voiceover/fastest-humans/01-usain-bolt.mp3",
    accent: "#EAB308",
    descriptor:
      "Seventeen years later, the Lightning Bolt's 9.58 from Berlin remains the fastest human performance ever recorded.",
  },
];

export const CHAMPION = ATHLETES[ATHLETES.length - 1];
export const WORLD_RECORD = 9.58;
export const SLOWEST_IN_LIST = 9.77;

export const DATA_DATE = "as of 24 Nov 2026";

export const DATA_SOURCE =
  "World Athletics · All-time top lists · 100 Metres men (outdoor, senior)";
export const DATA_URL =
  "https://worldathletics.org/records/all-time-toplists/sprints/100-metres/outdoor/men/senior";
export const DATA_NOTE =
  "Fastest wind-legal 100 m time per athlete; ties follow the World Athletics list order";

export const TICKER = [
  "BOLT 9.58",
  "GAY 9.69",
  "BLAKE 9.69",
  "POWELL 9.72",
  "GATLIN 9.74",
  "THOMPSON 9.75",
  "COLEMAN 9.76",
  "BROMELL 9.76",
  "KERLEY 9.76",
  "OMANYALA 9.77",
];

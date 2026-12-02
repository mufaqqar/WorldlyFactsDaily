import type { Terrain } from "./theme";

export type CapitalStat = {
  label: string;
  value: string;
};

export type Capital = {
  /** Countdown slot, 10 → 1. */
  rank: number;
  /** City name. */
  name: string;
  /** Country and region line under the name. */
  location: string;
  /** ISO-3166 alpha-2 code for the flag plate. */
  code: string;
  /** Internal art fallback behind the photo. */
  terrain: Terrain;
  tagline: string;
  blurb: string;
  statA: CapitalStat;
  statB: CapitalStat;
  accent: string;
  /** Short style label on the card chip. */
  chip: string;
  /** Narration clip, relative to `public/`. */
  audio: string;
  /** Photo, relative to `public/`. */
  image: string;
};

/**
 * An explicitly editorial countdown — there is no official ranking of the
 * world's most beautiful capitals, so the order is presentation only.
 *
 * Criteria: architecture, historic streetscapes, waterfronts or parks, and
 * overall visual character. Beauty is subjective. Facts are limited to
 * stable, checkable details (rivers, landmark names, UNESCO and award years)
 * from the Wikipedia articles listed in DATA_SOURCE below.
 */
export const CAPITALS: Capital[] = [
  {
    rank: 10,
    name: "Copenhagen",
    location: "Denmark · Northern Europe",
    code: "dk",
    terrain: "coast",
    tagline: "Colour on the harbour",
    blurb:
      "Seventeenth-century houses in Nyhavn glow above the water, with Tivoli's gardens and a city rebuilt around bicycles and waterfronts.",
    statA: { label: "Signature", value: "Nyhavn" },
    statB: { label: "Settled", value: "10th century" },
    accent: "#FDA4AF",
    chip: "Harbour colour",
    audio: "voiceover/beautiful-capitals/10-copenhagen.mp3",
    image: "portraits/capitals/10-copenhagen.jpg",
  },
  {
    rank: 9,
    name: "Stockholm",
    location: "Sweden · Northern Europe",
    code: "se",
    terrain: "island",
    tagline: "A city on fourteen islands",
    blurb:
      "Lake Mälaren meets the Baltic across fourteen islands, with the cobbled lanes of Gamla Stan and an archipelago just beyond the centre.",
    statA: { label: "Founded", value: "1252" },
    statB: { label: "Islands", value: "14" },
    accent: "#93C5FD",
    chip: "Island city",
    audio: "voiceover/beautiful-capitals/09-stockholm.mp3",
    image: "portraits/capitals/09-stockholm.jpg",
  },
  {
    rank: 8,
    name: "Ljubljana",
    location: "Slovenia · Central Europe",
    code: "si",
    terrain: "island",
    tagline: "The green capital",
    blurb:
      "A hilltop castle watches over dragon bridges and café-lined banks of the Ljubljanica, one of Europe's most walkable old towns.",
    statA: { label: "River", value: "Ljubljanica" },
    statB: { label: "Green Capital", value: "2016" },
    accent: "#6EE7B7",
    chip: "Green capital",
    audio: "voiceover/beautiful-capitals/08-ljubljana.mp3",
    image: "portraits/capitals/08-ljubljana.jpg",
  },
  {
    rank: 7,
    name: "Lisbon",
    location: "Portugal · Southwestern Europe",
    code: "pt",
    terrain: "coast",
    tagline: "Light on the Tagus",
    blurb:
      "Tiled facades and yellow trams climb steep hills above the Tagus, with the winding alleys of Alfama below the castle.",
    statA: { label: "River", value: "Tagus" },
    statB: { label: "Old quarter", value: "Alfama" },
    accent: "#FDBA74",
    chip: "Atlantic light",
    audio: "voiceover/beautiful-capitals/07-lisbon.mp3",
    image: "portraits/capitals/07-lisbon.jpg",
  },
  {
    rank: 6,
    name: "Amsterdam",
    location: "Netherlands · Western Europe",
    code: "nl",
    terrain: "lagoon",
    tagline: "Venice of the North",
    blurb:
      "Gabled houses lean over a belt of canals inscribed on the UNESCO World Heritage List in 2010, best seen from a boat or a bicycle.",
    statA: { label: "UNESCO", value: "2010" },
    statB: { label: "Nickname", value: "Venice of the North" },
    accent: "#67E8F9",
    chip: "Canal city",
    audio: "voiceover/beautiful-capitals/06-amsterdam.mp3",
    image: "portraits/capitals/06-amsterdam.png",
  },
  {
    rank: 5,
    name: "Budapest",
    location: "Hungary · Central Europe",
    code: "hu",
    terrain: "lagoon",
    tagline: "Pearl of the Danube",
    blurb:
      "The Danube divides hilly Buda from flat Pest, joined by the Chain Bridge, with the Parliament building and thermal baths on either bank.",
    statA: { label: "River", value: "Danube" },
    statB: { label: "Landmark", value: "Chain Bridge" },
    accent: "#A7F3D0",
    chip: "Pearl of the Danube",
    audio: "voiceover/beautiful-capitals/05-budapest.mp3",
    image: "portraits/capitals/05-budapest.jpg",
  },
  {
    rank: 4,
    name: "Vienna",
    location: "Austria · Central Europe",
    code: "at",
    terrain: "mountain",
    tagline: "Imperial grandeur",
    blurb:
      "Ringstrasse boulevards, the Hofburg and the gardens of Schönbrunn preserve the scale of the Habsburg empire at a gentle coffee-house pace.",
    statA: { label: "Palace", value: "Schönbrunn" },
    statB: { label: "River", value: "Danube" },
    accent: "#C4B5FD",
    chip: "Imperial",
    audio: "voiceover/beautiful-capitals/04-vienna.mp3",
    image: "portraits/capitals/04-vienna.jpg",
  },
  {
    rank: 3,
    name: "Rome",
    location: "Italy · Southern Europe",
    code: "it",
    terrain: "coast",
    tagline: "The Eternal City",
    blurb:
      "Ancient forums and the Colosseum sit beneath Baroque piazzas and fountains across the seven hills of a UNESCO-listed historic centre.",
    statA: { label: "Signature", value: "Colosseum" },
    statB: { label: "Geography", value: "Seven hills" },
    accent: "#FCD34D",
    chip: "Eternal City",
    audio: "voiceover/beautiful-capitals/03-rome.mp3",
    image: "portraits/capitals/03-rome.jpg",
  },
  {
    rank: 2,
    name: "Prague",
    location: "Czech Republic · Central Europe",
    code: "cz",
    terrain: "mountain",
    tagline: "The fairy-tale capital",
    blurb:
      "Red roofs, Charles Bridge and the astronomical clock in Old Town Square give this Gothic and Baroque city an almost unreal skyline.",
    statA: { label: "UNESCO", value: "1992" },
    statB: { label: "River", value: "Vltava" },
    accent: "#FBBF24",
    chip: "Gothic & Baroque",
    audio: "voiceover/beautiful-capitals/02-prague.mp3",
    image: "portraits/capitals/02-prague.jpg",
  },
  {
    rank: 1,
    name: "Paris",
    location: "France · Western Europe",
    code: "fr",
    terrain: "coast",
    tagline: "The City of Light",
    blurb:
      "Haussmann boulevards and ironwork meet the Eiffel Tower, the Seine and the art of a capital that looks like a postcard from every angle.",
    statA: { label: "River", value: "Seine" },
    statB: { label: "Nickname", value: "City of Light" },
    accent: "#FDE68A",
    chip: "City of Light",
    audio: "voiceover/beautiful-capitals/01-paris.mp3",
    image: "portraits/capitals/01-paris.jpg",
  },
];

export const CHAMPION = CAPITALS[CAPITALS.length - 1];

export const DATA_SOURCE = "Wikipedia — capital city articles";
export const DATA_URL = "https://en.wikipedia.org/wiki/List_of_capitals";
export const DATA_DATE = "Accessed 22 Nov 2026";
export const METHODOLOGY =
  "An editorial countdown based on architecture, historic streetscapes, waterfronts and overall visual character — not an official ranking.";
export const DATA_NOTE =
  "There is no authoritative ranking of beautiful capitals, so this order is a curated editorial selection. " +
  "Rivers, landmarks, UNESCO inscriptions and award years are taken from the relevant English Wikipedia city articles, " +
  "accessed 22 Nov 2026. Beauty is subjective and the list is for entertainment.";

export const TICKER = [
  "PARIS",
  "PRAGUE",
  "ROME",
  "VIENNA",
  "BUDAPEST",
  "AMSTERDAM",
  "LISBON",
  "LJUBLJANA",
  "STOCKHOLM",
  "COPENHAGEN",
];

export const SOURCE_SHORT = "Wikipedia · 22 Nov 2026";

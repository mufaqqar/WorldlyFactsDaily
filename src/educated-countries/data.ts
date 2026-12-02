export type Country = {
  rank: number;
  name: string;
  region: string;
  countryCode: string;
  /** Share of adults aged 25-64 with tertiary education, in percent (OECD 2022). */
  rate: number;
  rateLabel: string;
  /** Percentage-point difference from the OECD average (40.44%). */
  vsOecd: string;
  /** Percentage-point gap to Canada, the leader in this table. */
  vsLeader: string;
  headline: string;
  descriptor: string;
  image: string;
  monogram: string;
  audio: string;
  accent: string;
};

/**
 * Top 10 countries by tertiary education attainment.
 * Source: OECD "Education attainment" 2022 data, mirrored on Wikipedia's
 * "List of countries by tertiary education attainment" page, accessed
 * 23 November 2026. Figures are the share of 25- to 64-year-olds who have
 * completed tertiary education. The OECD average in the same table is 40.44%.
 * The order is official from that table, not editorial.
 */
export const COUNTRIES: Country[] = [
  {
    rank: 10,
    name: "Norway",
    region: "Europe",
    countryCode: "no",
    rate: 48.1,
    rateLabel: "48.10%",
    vsOecd: "+7.66 pp",
    vsLeader: "-14.64 pp",
    headline: "Nordic degree attainment",
    descriptor:
      "Almost half of Norwegian adults have completed tertiary education, well above the OECD average.",
    image: "portraits/educated-countries/10-norway.jpg",
    monogram: "NO",
    audio: "voiceover/educated-countries/10-norway.mp3",
    accent: "#38BDF8",
  },
  {
    rank: 9,
    name: "Sweden",
    region: "Europe",
    countryCode: "se",
    rate: 48.53,
    rateLabel: "48.53%",
    vsOecd: "+8.09 pp",
    vsLeader: "-14.21 pp",
    headline: "Just ahead of Norway",
    descriptor:
      "Sweden edges its Nordic neighbour, with more than eight points above the OECD average.",
    image: "portraits/educated-countries/09-sweden.jpg",
    monogram: "SE",
    audio: "voiceover/educated-countries/09-sweden.mp3",
    accent: "#60A5FA",
  },
  {
    rank: 8,
    name: "United States",
    region: "North America",
    countryCode: "us",
    rate: 50.02,
    rateLabel: "50.02%",
    vsOecd: "+9.58 pp",
    vsLeader: "-12.72 pp",
    headline: "Just over half",
    descriptor:
      "A slight majority of American adults have completed tertiary education, almost ten points above the OECD average.",
    image: "portraits/educated-countries/08-united-states.jpg",
    monogram: "US",
    audio: "voiceover/educated-countries/08-united-states.mp3",
    accent: "#F472B6",
  },
  {
    rank: 7,
    name: "Israel",
    region: "Western Asia",
    countryCode: "il",
    rate: 50.62,
    rateLabel: "50.62%",
    vsOecd: "+10.18 pp",
    vsLeader: "-12.12 pp",
    headline: "Past the halfway mark",
    descriptor:
      "Israel clears fifty percent in this table, just ahead of the United States.",
    image: "portraits/educated-countries/07-israel.jpg",
    monogram: "IL",
    audio: "voiceover/educated-countries/07-israel.mp3",
    accent: "#93C5FD",
  },
  {
    rank: 6,
    name: "United Kingdom",
    region: "Europe",
    countryCode: "gb",
    rate: 51.32,
    rateLabel: "51.32%",
    vsOecd: "+10.88 pp",
    vsLeader: "-11.42 pp",
    headline: "Above ten points",
    descriptor:
      "The United Kingdom sits more than ten percentage points above the OECD average on tertiary attainment.",
    image: "portraits/educated-countries/06-united-kingdom.jpg",
    monogram: "UK",
    audio: "voiceover/educated-countries/06-united-kingdom.mp3",
    accent: "#A78BFA",
  },
  {
    rank: 5,
    name: "Luxembourg",
    region: "Europe",
    countryCode: "lu",
    rate: 51.49,
    rateLabel: "51.49%",
    vsOecd: "+11.05 pp",
    vsLeader: "-11.25 pp",
    headline: "Small country, high attainment",
    descriptor:
      "Luxembourg reaches the top five despite being one of the smallest countries in the dataset.",
    image: "portraits/educated-countries/05-luxembourg.jpg",
    monogram: "LU",
    audio: "voiceover/educated-countries/05-luxembourg.mp3",
    accent: "#FBBF24",
  },
  {
    rank: 4,
    name: "Australia",
    region: "Oceania",
    countryCode: "au",
    rate: 51.5,
    rateLabel: "51.50%",
    vsOecd: "+11.06 pp",
    vsLeader: "-11.24 pp",
    headline: "A photo finish",
    descriptor:
      "Australia edges Luxembourg by one hundredth of a percentage point: 51.50 percent against 51.49 percent.",
    image: "portraits/educated-countries/04-australia.jpg",
    monogram: "AU",
    audio: "voiceover/educated-countries/04-australia.mp3",
    accent: "#34D399",
  },
  {
    rank: 3,
    name: "South Korea",
    region: "East Asia",
    countryCode: "kr",
    rate: 52.8,
    rateLabel: "52.80%",
    vsOecd: "+12.36 pp",
    vsLeader: "-9.94 pp",
    headline: "East Asia's leader",
    descriptor:
      "South Korea has the highest tertiary attainment in East Asia in this OECD table, nearly ten points behind Canada.",
    image: "portraits/educated-countries/03-south-korea.jpg",
    monogram: "KR",
    audio: "voiceover/educated-countries/03-south-korea.mp3",
    accent: "#F87171",
  },
  {
    rank: 2,
    name: "Ireland",
    region: "Europe",
    countryCode: "ie",
    rate: 54.39,
    rateLabel: "54.39%",
    vsOecd: "+13.95 pp",
    vsLeader: "-8.35 pp",
    headline: "Close to Canada",
    descriptor:
      "Ireland is the runner-up, just over eight percentage points behind Canada.",
    image: "portraits/educated-countries/02-ireland.jpg",
    monogram: "IE",
    audio: "voiceover/educated-countries/02-ireland.mp3",
    accent: "#4ADE80",
  },
  {
    rank: 1,
    name: "Canada",
    region: "North America",
    countryCode: "ca",
    rate: 62.74,
    rateLabel: "62.74%",
    vsOecd: "+22.30 pp",
    vsLeader: "Leader",
    headline: "Top of the table",
    descriptor:
      "Canada leads this OECD table with 62.74 percent, more than twenty-two points above the OECD average.",
    image: "portraits/educated-countries/01-canada.jpg",
    monogram: "CA",
    audio: "voiceover/educated-countries/01-canada.mp3",
    accent: "#FCD34D",
  },
];

export const CHAMPION = COUNTRIES[COUNTRIES.length - 1];
export const MAX_RATE = Math.max(...COUNTRIES.map((country) => country.rate));
export const OECD_AVERAGE = 40.44;

export const DATA_SOURCE = "OECD 2022 (Wikipedia mirror)";
export const DATA_URL =
  "https://en.wikipedia.org/wiki/List_of_countries_by_tertiary_education_attainment";
export const DATA_DATE = "Accessed 23 Nov 2026";
export const METHODOLOGY =
  "Ranked by the share of adults aged 25 to 64 who completed tertiary education, using the OECD 2022 table mirrored on Wikipedia.";
export const DATA_NOTE =
  "Figures are the 2022 tertiary attainment rates in the OECD table mirrored on " +
  "List of countries by tertiary education attainment, accessed 23 Nov 2026. " +
  "The OECD average in the same table is 40.44 percent. Percentage-point " +
  "differences are calculated from those figures. This measures degrees held by " +
  "adults, not school quality or student test scores.";

export const TICKER = [
  "CANADA",
  "IRELAND",
  "SOUTH KOREA",
  "AUSTRALIA",
  "LUXEMBOURG",
  "UNITED KINGDOM",
  "ISRAEL",
  "UNITED STATES",
  "SWEDEN",
  "NORWAY",
];

export const SOURCE_SHORT = "OECD · 2022 tertiary attainment";

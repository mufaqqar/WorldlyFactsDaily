export type Economy = {
  rank: number;
  name: string;
  region: string;
  countryCode: string;
  /** Nominal GDP in trillions of USD (IMF 2026 projection). */
  gdp: number;
  gdpLabel: string;
  /** Share of the projected 2026 world economy, from the same IMF table. */
  share: string;
  /** GDP relative to the number one economy, from the same IMF table. */
  vsLeader: string;
  headline: string;
  descriptor: string;
  image: string;
  monogram: string;
  audio: string;
  accent: string;
};

/**
 * Top 10 economies by projected 2026 nominal GDP.
 * Source: IMF World Economic Outlook 2026 estimates mirrored on Wikipedia's
 * "List of countries by GDP (nominal)" page, accessed 22 November 2026.
 * Figures are USD trillions at market exchange rates. The order is official
 * (by IMF estimate), not editorial.
 */
export const ECONOMIES: Economy[] = [
  {
    rank: 10,
    name: "Brazil",
    region: "South America",
    countryCode: "br",
    gdp: 2.654761,
    gdpLabel: "$2.65T",
    share: "2.07%",
    vsLeader: "0.08× #1",
    headline: "South America's largest economy",
    descriptor:
      "Agriculture, mining, oil and a vast domestic services market make Brazil the biggest economy in South America.",
    image: "portraits/economies/10-brazil.jpg",
    monogram: "BR",
    audio: "voiceover/largest-economies/10-brazil.mp3",
    accent: "#34D399",
  },
  {
    rank: 9,
    name: "Italy",
    region: "Europe",
    countryCode: "it",
    gdp: 2.701737,
    gdpLabel: "$2.70T",
    share: "2.11%",
    vsLeader: "0.08× #1",
    headline: "Manufacturing & design",
    descriptor:
      "A euro-area industrial powerhouse known for machinery, fashion, food production and design.",
    image: "portraits/economies/09-italy.jpg",
    monogram: "IT",
    audio: "voiceover/largest-economies/09-italy.mp3",
    accent: "#FBBF24",
  },
  {
    rank: 8,
    name: "Russia",
    region: "Eurasia",
    countryCode: "ru",
    gdp: 2.861156,
    gdpLabel: "$2.86T",
    share: "2.24%",
    vsLeader: "0.09× #1",
    headline: "Energy-driven output",
    descriptor:
      "Oil, gas and metals exports remain central to a resource-heavy economy whose dollar value moves with commodity prices.",
    image: "portraits/economies/08-russia.jpg",
    monogram: "RU",
    audio: "voiceover/largest-economies/08-russia.mp3",
    accent: "#F87171",
  },
  {
    rank: 7,
    name: "France",
    region: "Europe",
    countryCode: "fr",
    gdp: 3.554155,
    gdpLabel: "$3.55T",
    share: "2.78%",
    vsLeader: "0.11× #1",
    headline: "Europe's second-largest economy",
    descriptor:
      "A diversified economy with strong aerospace, luxury goods, agriculture and tourism sectors.",
    image: "portraits/economies/07-france.jpg",
    monogram: "FR",
    audio: "voiceover/largest-economies/07-france.mp3",
    accent: "#93C5FD",
  },
  {
    rank: 6,
    name: "India",
    region: "South Asia",
    countryCode: "in",
    gdp: 4.060207,
    gdpLabel: "$4.06T",
    share: "3.17%",
    vsLeader: "0.12× #1",
    headline: "The rising giant",
    descriptor:
      "Fast-growing services, manufacturing and domestic demand are narrowing the gap with Japan and the United Kingdom.",
    image: "portraits/economies/06-india.jpg",
    monogram: "IN",
    audio: "voiceover/largest-economies/06-india.mp3",
    accent: "#FB923C",
  },
  {
    rank: 5,
    name: "United Kingdom",
    region: "Europe",
    countryCode: "gb",
    gdp: 4.268446,
    gdpLabel: "$4.27T",
    share: "3.33%",
    vsLeader: "0.13× #1",
    headline: "Services & finance",
    descriptor:
      "London's financial services and a broad services sector anchor the British economy.",
    image: "portraits/economies/05-united-kingdom.jpeg",
    monogram: "UK",
    audio: "voiceover/largest-economies/05-united-kingdom.mp3",
    accent: "#A78BFA",
  },
  {
    rank: 4,
    name: "Japan",
    region: "East Asia",
    countryCode: "jp",
    gdp: 4.341986,
    gdpLabel: "$4.34T",
    share: "3.39%",
    vsLeader: "0.13× #1",
    headline: "High-tech exporter",
    descriptor:
      "A mature, high-tech economy with major automotive, electronics and machinery exporters.",
    image: "portraits/economies/04-japan.jpg",
    monogram: "JP",
    audio: "voiceover/largest-economies/04-japan.mp3",
    accent: "#F472B6",
  },
  {
    rank: 3,
    name: "Germany",
    region: "Europe",
    countryCode: "de",
    gdp: 5.471299,
    gdpLabel: "$5.47T",
    share: "4.27%",
    vsLeader: "0.17× #1",
    headline: "Europe's largest economy",
    descriptor:
      "Built on advanced manufacturing, engineering and exports, Germany anchors the euro area.",
    image: "portraits/economies/03-germany.jpg",
    monogram: "DE",
    audio: "voiceover/largest-economies/03-germany.mp3",
    accent: "#FBBF24",
  },
  {
    rank: 2,
    name: "China",
    region: "East Asia",
    countryCode: "cn",
    gdp: 21.546403,
    gdpLabel: "$21.55T",
    share: "16.83%",
    vsLeader: "0.66× #1",
    headline: "The manufacturing powerhouse",
    descriptor:
      "The world's manufacturing hub combines enormous industrial output with a vast domestic market.",
    image: "portraits/economies/02-china.jpg",
    monogram: "CN",
    audio: "voiceover/largest-economies/02-china.mp3",
    accent: "#F87171",
  },
  {
    rank: 1,
    name: "United States",
    region: "North America",
    countryCode: "us",
    gdp: 32.642373,
    gdpLabel: "$32.64T",
    share: "25.50%",
    vsLeader: "1.00× #1",
    headline: "The world's biggest economy",
    descriptor:
      "Services, technology, finance and consumer spending make the United States the largest economy by output.",
    image: "portraits/economies/01-united-states.jpg",
    monogram: "US",
    audio: "voiceover/largest-economies/01-united-states.mp3",
    accent: "#FBBF24",
  },
];

export const CHAMPION = ECONOMIES[ECONOMIES.length - 1];
export const MAX_GDP = Math.max(...ECONOMIES.map((economy) => economy.gdp));
export const WORLD_GDP_TRILLIONS = 128.003776;

export const DATA_SOURCE = "IMF WEO 2026 (Wikipedia mirror)";
export const DATA_URL =
  "https://en.wikipedia.org/wiki/List_of_countries_by_GDP_(nominal)";
export const DATA_DATE = "Accessed 22 Nov 2026";
export const METHODOLOGY =
  "Ranked by 2026 nominal GDP forecasts from the IMF, in US dollars at market exchange rates.";
export const DATA_NOTE =
  "GDP figures are the IMF's 2026 estimates listed in the Wikipedia mirror of " +
  "List of countries by GDP (nominal), accessed 22 Nov 2026. World share and the " +
  "comparison with number one are calculated from the same table. Nominal GDP " +
  "reflects market exchange rates, so it differs from purchasing-power-parity rankings.";

export const TICKER = [
  "UNITED STATES",
  "CHINA",
  "GERMANY",
  "JAPAN",
  "UNITED KINGDOM",
  "INDIA",
  "FRANCE",
  "RUSSIA",
  "ITALY",
  "BRAZIL",
];

export const SOURCE_SHORT = "IMF · 2026 GDP forecast";

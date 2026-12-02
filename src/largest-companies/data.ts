export type Company = {
  rank: number;
  name: string;
  industry: string;
  country: string;
  countryCode: string;
  /** Annual revenue in billions of USD (Fortune Global 500, 2026 list). */
  revenue: number;
  revenueLabel: string;
  profit: string;
  employees: string;
  headline: string;
  descriptor: string;
  image: string | null;
  monogram: string;
  audio: string;
  accent: string;
};

/**
 * Top 10 companies by annual revenue from the 2026 Fortune Global 500.
 * The list covers fiscal years ending on or before 31 March 2026.
 * Revenue figures are the exact USD amounts published in the ranking.
 * Order is official (by revenue) — this is not an editorial opinion list.
 */
export const COMPANIES: Company[] = [
  {
    rank: 10,
    name: "China National Petroleum",
    industry: "Oil & Gas",
    country: "China",
    countryCode: "cn",
    revenue: 401.93,
    revenueLabel: "$401.93B",
    profit: "$21.2B",
    employees: "948,580",
    headline: "China's state-owned oil giant",
    descriptor:
      "The upstream and downstream energy champion supplies a huge share of China's fuel and powers a workforce of nearly one million.",
    image: "portraits/companies/10-cnpc.jpg",
    monogram: "CNPC",
    audio: "voiceover/largest-companies/10-cnpc.mp3",
    accent: "#F87171",
  },
  {
    rank: 9,
    name: "CVS Health",
    industry: "Health Care",
    country: "United States",
    countryCode: "us",
    revenue: 402.07,
    revenueLabel: "$402.07B",
    profit: "$1.8B",
    employees: "259,500",
    headline: "Pharmacy, insurance and care",
    descriptor:
      "One of America's largest health care providers, combining retail pharmacies, medical insurance and the Aetna network.",
    image: "portraits/companies/09-cvs-health.jpg",
    monogram: "CVS",
    audio: "voiceover/largest-companies/09-cvs-health.mp3",
    accent: "#FB7185",
  },
  {
    rank: 8,
    name: "Alphabet",
    industry: "Internet Services",
    country: "United States",
    countryCode: "us",
    revenue: 402.84,
    revenueLabel: "$402.84B",
    profit: "$132.0B",
    employees: "190,820",
    headline: "The company behind Google",
    descriptor:
      "Search, YouTube, Android and Google Cloud make Alphabet one of the most profitable businesses ever created.",
    image: "portraits/companies/08-alphabet.jpg",
    monogram: "GOOG",
    audio: "voiceover/largest-companies/08-alphabet.mp3",
    accent: "#A78BFA",
  },
  {
    rank: 7,
    name: "McKesson",
    industry: "Health Wholesale",
    country: "United States",
    countryCode: "us",
    revenue: 403.43,
    revenueLabel: "$403.43B",
    profit: "$4.8B",
    employees: "42,300",
    headline: "The medicine supply chain",
    descriptor:
      "A pharmaceutical wholesaler that moves hundreds of billions of dollars of medicines through its vast distribution network.",
    image: null,
    monogram: "MCK",
    audio: "voiceover/largest-companies/07-mckesson.mp3",
    accent: "#38BDF8",
  },
  {
    rank: 6,
    name: "Apple",
    industry: "Technology",
    country: "United States",
    countryCode: "us",
    revenue: 416.16,
    revenueLabel: "$416.16B",
    profit: "$112.0B",
    employees: "166,000",
    headline: "The iPhone powerhouse",
    descriptor:
      "Hardware, services and a global ecosystem delivered the second-highest profit of any company in this year's top ten.",
    image: "portraits/companies/06-apple.png",
    monogram: "APPLE",
    audio: "voiceover/largest-companies/06-apple.mp3",
    accent: "#E2E8F0",
  },
  {
    rank: 5,
    name: "Saudi Aramco",
    industry: "Energy",
    country: "Saudi Arabia",
    countryCode: "sa",
    revenue: 445.53,
    revenueLabel: "$445.53B",
    profit: "$92.8B",
    employees: "76,660",
    headline: "The world's oil heavyweight",
    descriptor:
      "Saudi Arabia's state-owned oil champion combines the planet's largest reserves with one of the highest profits in this ranking.",
    image: "portraits/companies/05-saudi-aramco.jpg",
    monogram: "ARAMCO",
    audio: "voiceover/largest-companies/05-saudi-aramco.mp3",
    accent: "#34D399",
  },
  {
    rank: 4,
    name: "UnitedHealth Group",
    industry: "Health Care",
    country: "United States",
    countryCode: "us",
    revenue: 447.57,
    revenueLabel: "$447.57B",
    profit: "$12.1B",
    employees: "390,000",
    headline: "Health insurance at scale",
    descriptor:
      "America's biggest health insurer, spanning insurance plans, care services and Optum's pharmacy and data businesses.",
    image: null,
    monogram: "UNH",
    audio: "voiceover/largest-companies/04-unitedhealth.mp3",
    accent: "#60A5FA",
  },
  {
    rank: 3,
    name: "State Grid",
    industry: "Electricity",
    country: "China",
    countryCode: "cn",
    revenue: 555.37,
    revenueLabel: "$555.37B",
    profit: "$11.1B",
    employees: "1,350,000",
    headline: "The world's largest utility",
    descriptor:
      "China's state-owned power grid operator delivers electricity across the country and employs more than one point three million people.",
    image: "portraits/companies/03-state-grid.jpg",
    monogram: "SGCC",
    audio: "voiceover/largest-companies/03-state-grid.mp3",
    accent: "#FBBF24",
  },
  {
    rank: 2,
    name: "Walmart",
    industry: "Retail",
    country: "United States",
    countryCode: "us",
    revenue: 713.16,
    revenueLabel: "$713.16B",
    profit: "$21.9B",
    employees: "2,100,000",
    headline: "The retail titan",
    descriptor:
      "With more than two million employees, Walmart runs the largest private workforce on the planet and a global retail empire.",
    image: "portraits/companies/02-walmart.png",
    monogram: "WMT",
    audio: "voiceover/largest-companies/02-walmart.mp3",
    accent: "#FACC15",
  },
  {
    rank: 1,
    name: "Amazon",
    industry: "Tech & Retail",
    country: "United States",
    countryCode: "us",
    revenue: 716.92,
    revenueLabel: "$716.92B",
    profit: "$77.7B",
    employees: "1,576,000",
    headline: "The new number one",
    descriptor:
      "E-commerce, cloud computing and advertising pushed Amazon past Walmart to become the world's largest company by revenue.",
    image: "portraits/companies/01-amazon.jpg",
    monogram: "AMZN",
    audio: "voiceover/largest-companies/01-amazon.mp3",
    accent: "#FBBF24",
  },
];

export const CHAMPION = COMPANIES[COMPANIES.length - 1];
export const MAX_REVENUE = Math.max(...COMPANIES.map((company) => company.revenue));

export const DATA_SOURCE = "Fortune Global 500 2026 (Wikipedia mirror)";
export const DATA_URL = "https://en.wikipedia.org/wiki/Fortune_Global_500";
export const DATA_DATE = "Accessed 22 Nov 2026";
export const METHODOLOGY =
  "Ranked by annual revenue in the 2026 Fortune Global 500 — fiscal years ending on or before 31 March 2026.";
export const DATA_NOTE =
  "Revenue, profit and employee figures come from the 2026 Fortune Global 500 and the Wikipedia mirror of that ranking, " +
  "using each company's most recent reported fiscal year. The order is official, not editorial. " +
  "Market capitalisation rankings differ because they measure a different thing.";

export const TICKER = [
  "AMAZON",
  "WALMART",
  "STATE GRID",
  "UNITEDHEALTH",
  "SAUDI ARAMCO",
  "APPLE",
  "MCKESSON",
  "ALPHABET",
  "CVS HEALTH",
  "CNPC",
];

export const SOURCE_SHORT = "Fortune Global 500 2026";

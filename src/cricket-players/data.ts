export type CricketPlayer = {
  rank: number;
  name: string;
  country: string;
  countryCode: string;
  role: "Batter" | "Bowler" | "All-rounder";
  /** Format in which the rating below was achieved. */
  discipline: string;
  /** Highest current ICC rating across Test, ODI and T20I. */
  rating: number;
  highlight: string;
  /** null = no freely licensed portrait found; a monogram card is rendered. */
  image: string | null;
  monogram: string;
  audio: string;
  accent: string;
  descriptor: string;
};

export const CRICKET_PLAYERS: CricketPlayer[] = [
  {
    rank: 10,
    name: "Rashid Khan",
    country: "Afghanistan",
    countryCode: "af",
    role: "Bowler",
    discipline: "ODI bowling",
    rating: 760,
    highlight: "World No.1 · ODI & T20I bowling",
    image: "portraits/cricket/10-rashid-khan.jpg",
    monogram: "RK",
    audio: "voiceover/cricket-players/10-rashid-khan.mp3",
    accent: "#22C55E",
    descriptor:
      "A wrist-spinner who refuses to be hit — Afghanistan's talisman is the top-rated bowler in two formats.",
  },
  {
    rank: 9,
    name: "Virat Kohli",
    country: "India",
    countryCode: "in",
    role: "Batter",
    discipline: "ODI batting",
    rating: 781,
    highlight: "World No.3 · ODI batting",
    image: "portraits/cricket/09-virat-kohli.jpg",
    monogram: "VK",
    audio: "voiceover/cricket-players/09-virat-kohli.mp3",
    accent: "#F59E0B",
    descriptor:
      "The chase master still delivers when it matters most, ranked third among ODI batters in 2026.",
  },
  {
    rank: 8,
    name: "Travis Head",
    country: "Australia",
    countryCode: "au",
    role: "Batter",
    discipline: "Test batting",
    rating: 799,
    highlight: "World No.3 · Test batting",
    image: "portraits/cricket/08-travis-head.jpg",
    monogram: "TH",
    audio: "voiceover/cricket-players/08-travis-head.mp3",
    accent: "#FBBF24",
    descriptor:
      "Fearless at the top of the order, Head turns the biggest matches into personal statement innings.",
  },
  {
    rank: 7,
    name: "Joe Root",
    country: "England",
    countryCode: "gb",
    role: "Batter",
    discipline: "Test batting",
    rating: 816,
    highlight: "World No.2 · Test batting",
    image: "portraits/cricket/07-joe-root.jpg",
    monogram: "JR",
    audio: "voiceover/cricket-players/07-joe-root.mp3",
    accent: "#38BDF8",
    descriptor:
      "England's all-time leading run-scorer keeps rewriting the record books with quiet, relentless class.",
  },
  {
    rank: 6,
    name: "Shubman Gill",
    country: "India",
    countryCode: "in",
    role: "Batter",
    discipline: "ODI batting",
    rating: 822,
    highlight: "World No.1 · ODI batting",
    image: "portraits/cricket/06-shubman-gill.jpg",
    monogram: "SG",
    audio: "voiceover/cricket-players/06-shubman-gill.mp3",
    accent: "#A78BFA",
    descriptor:
      "India's Test captain and the world's number one ODI batter — the future has already arrived.",
  },
  {
    rank: 5,
    name: "Harry Brook",
    country: "England",
    countryCode: "gb",
    role: "Batter",
    discipline: "Test batting",
    rating: 861,
    highlight: "World No.1 · Test batting",
    image: "portraits/cricket/05-harry-brook.jpg",
    monogram: "HB",
    audio: "voiceover/cricket-players/05-harry-brook.mp3",
    accent: "#FB7185",
    descriptor:
      "Aggressive, assured and remarkably consistent — Brook currently leads the Test batting charts.",
  },
  {
    rank: 4,
    name: "Marco Jansen",
    country: "South Africa",
    countryCode: "za",
    role: "All-rounder",
    discipline: "Test bowling",
    rating: 875,
    highlight: "World No.1 · Test all-rounder",
    image: "portraits/cricket/04-marco-jansen.jpg",
    monogram: "MJ",
    audio: "voiceover/cricket-players/04-marco-jansen.mp3",
    accent: "#34D399",
    descriptor:
      "Two metres of left-arm pace with a bat in hand — the premier Test all-rounder of 2026.",
  },
  {
    rank: 3,
    name: "Mitchell Starc",
    country: "Australia",
    countryCode: "au",
    role: "Bowler",
    discipline: "Test bowling",
    rating: 881,
    highlight: "World No.1 · Test bowling",
    image: "portraits/cricket/03-mitchell-starc.jpg",
    monogram: "MS",
    audio: "voiceover/cricket-players/03-mitchell-starc.mp3",
    accent: "#60A5FA",
    descriptor:
      "Raw left-arm speed, pinpoint yorkers and a habit of striking exactly when his team needs it.",
  },
  {
    rank: 2,
    name: "Sahibzada Farhan",
    country: "Pakistan",
    countryCode: "pk",
    role: "Batter",
    discipline: "T20I batting",
    rating: 883,
    highlight: "World No.2 · T20I batting",
    image: null,
    monogram: "SF",
    audio: "voiceover/cricket-players/02-sahibzada-farhan.mp3",
    accent: "#F472B6",
    descriptor:
      "Pakistan's fearless opener has been one of the most destructive T20 batters of the year.",
  },
  {
    rank: 1,
    name: "Abhishek Sharma",
    country: "India",
    countryCode: "in",
    role: "Batter",
    discipline: "T20I batting",
    rating: 889,
    highlight: "World No.1 · T20I batting",
    image: null,
    monogram: "AS",
    audio: "voiceover/cricket-players/01-abhishek-sharma.mp3",
    accent: "#EAB308",
    descriptor:
      "The highest-rated cricketer in the world — India's opener owns the T20I batting charts.",
  },
];

export const TOP_RATING = Math.max(...CRICKET_PLAYERS.map((player) => player.rating));
export const CHAMPION = CRICKET_PLAYERS[CRICKET_PLAYERS.length - 1];

export const DATA_DATE = "2026 edition";

export const DATA_SOURCE =
  "ICC Men's Player Rankings (Test/ODI 10 Nov 2026, T20I 3 Nov 2026)";
export const DATA_NOTE =
  "Ranked by highest current ICC rating across Test, ODI and T20I";

export const TICKER = [
  "ABHISHEK SHARMA",
  "FARHAN",
  "STARC",
  "JANSEN",
  "BROOK",
  "GILL",
  "ROOT",
  "HEAD",
  "KOHLI",
  "RASHID KHAN",
];

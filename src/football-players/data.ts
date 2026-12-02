export type Player = {
  rank: number;
  name: string;
  rating: number; // world rating (0-100)
  club: string;
  position: string;
  country: string;
  countryCode: string;
  portrait: string;
  audio: string;
  accent: string;
  descriptor: string;
  objectPosition?: string;
};

export const PLAYERS: Player[] = [
  {
    rank: 10,
    name: "Pedri",
    rating: 93,
    club: "FC Barcelona",
    position: "Midfielder",
    country: "Spain",
    countryCode: "es",
    portrait: "portraits/football/10-pedri.jpg",
    audio: "voiceover/football-players/10-pedri.mp3",
    accent: "#F59E0B",
    descriptor: "Midfield maestro with vision, control, and effortless class.",
    objectPosition: "50% 16%",
  },
  {
    rank: 9,
    name: "Raphinha",
    rating: 94,
    club: "FC Barcelona",
    position: "Forward",
    country: "Brazil",
    countryCode: "br",
    portrait: "portraits/football/09-raphinha.jpg",
    audio: "voiceover/football-players/09-raphinha.mp3",
    accent: "#22C55E",
    descriptor: "Relentless winger delivering goals, creativity, and intensity.",
    objectPosition: "50% 16%",
  },
  {
    rank: 8,
    name: "Mohamed Salah",
    rating: 94,
    club: "Liverpool",
    position: "Forward",
    country: "Egypt",
    countryCode: "eg",
    portrait: "portraits/football/08-mohamed-salah.jpg",
    audio: "voiceover/football-players/08-mohamed-salah.mp3",
    accent: "#EF4444",
    descriptor: "Liverpool icon and elite finisher in the biggest moments.",
    objectPosition: "50% 14%",
  },
  {
    rank: 7,
    name: "Harry Kane",
    rating: 94,
    club: "Bayern Munich",
    position: "Striker",
    country: "England",
    countryCode: "gb",
    portrait: "portraits/football/06-harry-kane.jpg",
    audio: "voiceover/football-players/07-harry-kane.mp3",
    accent: "#60A5FA",
    descriptor: "Complete number nine with prolific scoring and link-up play.",
    objectPosition: "50% 14%",
  },
  {
    rank: 6,
    name: "Vinícius Júnior",
    rating: 95,
    club: "Real Madrid",
    position: "Forward",
    country: "Brazil",
    countryCode: "br",
    portrait: "portraits/football/07-vinicius-junior.jpg",
    audio: "voiceover/football-players/06-vinicius-junior.mp3",
    accent: "#FACC15",
    descriptor: "Electric winger who terrorizes defenses with pace and flair.",
    objectPosition: "50% 16%",
  },
  {
    rank: 5,
    name: "Jude Bellingham",
    rating: 95,
    club: "Real Madrid",
    position: "Midfielder",
    country: "England",
    countryCode: "gb",
    portrait: "portraits/football/05-jude-bellingham.jpg",
    audio: "voiceover/football-players/05-jude-bellingham.mp3",
    accent: "#A78BFA",
    descriptor: "Box-to-box force combining power, goals, and leadership.",
    objectPosition: "50% 14%",
  },
  {
    rank: 4,
    name: "Lamine Yamal",
    rating: 96,
    club: "FC Barcelona",
    position: "Forward",
    country: "Spain",
    countryCode: "es",
    portrait: "portraits/football/04-lamine-yamal.jpg",
    audio: "voiceover/football-players/04-lamine-yamal.mp3",
    accent: "#38BDF8",
    descriptor: "Teenage phenomenon dazzling the world with fearless creativity.",
    objectPosition: "50% 16%",
  },
  {
    rank: 3,
    name: "Ousmane Dembélé",
    rating: 97,
    club: "Paris Saint-Germain",
    position: "Forward",
    country: "France",
    countryCode: "fr",
    portrait: "portraits/football/03-ousmane-dembele.jpg",
    audio: "voiceover/football-players/03-ousmane-dembele.mp3",
    accent: "#FB7185",
    descriptor: "Ballon d'Or-winning star with explosive, two-footed brilliance.",
    objectPosition: "50% 14%",
  },
  {
    rank: 2,
    name: "Kylian Mbappé",
    rating: 98,
    club: "Real Madrid",
    position: "Forward",
    country: "France",
    countryCode: "fr",
    portrait: "portraits/football/02-kylian-mbappe.jpg",
    audio: "voiceover/football-players/02-kylian-mbappe.mp3",
    accent: "#3B82F6",
    descriptor: "Superstar forward blending breathtaking pace and finishing.",
    objectPosition: "50% 14%",
  },
  {
    rank: 1,
    name: "Erling Haaland",
    rating: 99,
    club: "Manchester City",
    position: "Striker",
    country: "Norway",
    countryCode: "no",
    portrait: "portraits/football/01-erling-haaland.jpg",
    audio: "voiceover/football-players/01-erling-haaland.mp3",
    accent: "#34D399",
    descriptor: "The most dominant goal machine in world football.",
    objectPosition: "50% 14%",
  },
];

export const TOP_RATING = Math.max(...PLAYERS.map((player) => player.rating));

export const DATA_SOURCE = "Editorial world football ranking";
export const DATA_DATE = "2026 season";
export const DATA_NOTE = "Curated top 10 based on form, impact, and achievements";

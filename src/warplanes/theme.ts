import { displayFamily, interFamily, monoFamily } from "../fonts";

export { displayFamily, interFamily, monoFamily };

// Midnight cockpit / radar palette — cool steel with signal cyan and gold.
export const palette = {
  bg: "#050A12",
  bgAlt: "#0A1420",
  bgDeep: "#02050B",
  ink: "#F3F8FF",
  muted: "#8FA5BF",
  mutedDeep: "#5C718C",
  cyan: "#38BDF8",
  cyanSoft: "#BAE6FD",
  cyanPale: "#F0F9FF",
  cyanDeep: "#0C4A6E",
  gold: "#FBBF24",
  goldSoft: "#FDE68A",
  red: "#F87171",
  silver: "#CBD5E1",
  line: "rgba(56,189,248,0.18)",
  glass: "rgba(6,14,24,0.78)",
};

export const signalGradient =
  "linear-gradient(180deg, #F0F9FF 0%, #BAE6FD 18%, #38BDF8 48%, #0284C7 78%, #075985 100%)";

export const signalHorizontal =
  "linear-gradient(90deg, #075985 0%, #0284C7 22%, #BAE6FD 50%, #38BDF8 74%, #075985 100%)";

export const steelGradient =
  "linear-gradient(150deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.012) 52%, rgba(56,189,248,0.05) 100%)";

export const textGlow =
  "0 0 26px rgba(56,189,248,0.28), 0 18px 60px rgba(0,0,0,0.62)";

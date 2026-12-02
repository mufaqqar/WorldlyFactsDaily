import { displayFamily, interFamily, monoFamily } from "../fonts";

export { displayFamily, interFamily, monoFamily };

// Night-stadium palette — pitch green, floodlight gold and deep teal.
export const palette = {
  bg: "#050D0A",
  bgAlt: "#0B1A14",
  bgDeep: "#020604",
  ink: "#F8FAF5",
  muted: "#9AAEA4",
  mutedDeep: "#6B8378",
  gold: "#E7B84B",
  goldSoft: "#FFF0BE",
  goldPale: "#FFF9E8",
  green: "#22C55E",
  greenSoft: "#86EFAC",
  blue: "#7DD3FC",
  line: "rgba(231,184,75,0.2)",
  glass: "rgba(8,20,15,0.74)",
};

export const goldGradient =
  "linear-gradient(180deg, #FFF9E8 0%, #FFF0BE 18%, #E7B84B 50%, #9A6E1C 82%, #4A340D 100%)";

/** Brighter gold for large numeric counters — keeps every digit legible. */
export const counterGradient =
  "linear-gradient(180deg, #FFFDF2 0%, #FFE9A8 38%, #E7B84B 72%, #C08A24 100%)";

export const greenGradient =
  "linear-gradient(180deg, #ECFDF5 0%, #86EFAC 32%, #22C55E 72%, #14532D 100%)";

export const panelGradient =
  "linear-gradient(155deg, rgba(255,255,255,0.065) 0%, rgba(255,255,255,0.012) 55%, rgba(34,197,94,0.05) 100%)";

export const pitchGradient =
  "linear-gradient(180deg, #07130E 0%, #0B1F16 42%, #06100B 100%)";

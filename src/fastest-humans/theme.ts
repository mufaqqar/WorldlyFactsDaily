import { displayFamily, interFamily, monoFamily } from "../fonts";

export { displayFamily, interFamily, monoFamily };

// Night-track palette — stadium floodlights, electric cyan and gold.
export const palette = {
  bg: "#050A12",
  bgAlt: "#0B1726",
  bgDeep: "#02050A",
  ink: "#F8FAFF",
  muted: "#9DB0C7",
  mutedDeep: "#6C8099",
  gold: "#F5B942",
  goldSoft: "#FFE6A6",
  goldPale: "#FFF8E6",
  cyan: "#38E1F0",
  cyanSoft: "#A5F3FC",
  green: "#34D399",
  line: "rgba(56,225,240,0.22)",
  glass: "rgba(6,14,24,0.74)",
};

export const goldGradient =
  "linear-gradient(180deg, #FFFDF2 0%, #FFE6A6 20%, #F5B942 54%, #B97C14 84%, #5A3A08 100%)";

/** Brighter gold for large numeric counters — keeps every digit legible. */
export const counterGradient =
  "linear-gradient(180deg, #FFFFFF 0%, #FFF3C4 34%, #F5B942 70%, #D18E1C 100%)";

export const cyanGradient =
  "linear-gradient(180deg, #ECFEFF 0%, #A5F3FC 32%, #38E1F0 70%, #0E7490 100%)";

export const panelGradient =
  "linear-gradient(155deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.015) 55%, rgba(56,225,240,0.05) 100%)";

export const trackGradient =
  "linear-gradient(180deg, #050A12 0%, #0C1B2B 46%, #06111D 100%)";

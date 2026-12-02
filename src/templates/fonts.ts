import {
  Cormorant_Garamond,
  DM_Sans,
  DM_Serif_Display,
  Fraunces,
  Instrument_Sans,
  Instrument_Serif,
  Inter_Tight,
  Lora,
  Nunito_Sans,
  Outfit,
  Source_Sans_3,
} from "next/font/google";

import type { FontPairKey } from "@/lib/sites/theme";

/**
 * Fontes das combinações escolhíveis na identidade visual. `preload: false`:
 * o navegador só baixa a fonte quando um site realmente a usa.
 */

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  preload: false,
});
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  preload: false,
});
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  preload: false,
});
const instrumentSans = Instrument_Sans({ subsets: ["latin"], preload: false });
const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  preload: false,
});
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  preload: false,
});
const dmSans = DM_Sans({ subsets: ["latin"], preload: false });
const lora = Lora({
  subsets: ["latin"],
  style: ["normal", "italic"],
  preload: false,
});
const nunitoSans = Nunito_Sans({ subsets: ["latin"], preload: false });
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  preload: false,
});
const interTight = Inter_Tight({ subsets: ["latin"], preload: false });

export const FONT_PAIR_FAMILIES: Record<
  FontPairKey,
  { display: string; body: string }
> = {
  classica: {
    display: cormorant.style.fontFamily,
    body: outfit.style.fontFamily,
  },
  editorial: {
    display: instrumentSerif.style.fontFamily,
    body: instrumentSans.style.fontFamily,
  },
  elegante: {
    display: cormorant.style.fontFamily,
    body: sourceSans.style.fontFamily,
  },
  contemporanea: {
    display: dmSerif.style.fontFamily,
    body: dmSans.style.fontFamily,
  },
  humanista: {
    display: lora.style.fontFamily,
    body: nunitoSans.style.fontFamily,
  },
  revista: {
    display: fraunces.style.fontFamily,
    body: interTight.style.fontFamily,
  },
};

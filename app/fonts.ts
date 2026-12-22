import localFont from "next/font/local";

/** Public site typeface: Anek (Ek Type, SIL OFL). It has a width axis, used for the wide headings. */
export const anek = localFont({
  src: "./fonts/AnekLatin-latin.woff2",
  variable: "--font-anek",
  weight: "400 800",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});

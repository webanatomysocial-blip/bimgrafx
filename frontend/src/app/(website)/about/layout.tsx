import type { ReactNode } from "react";
import { Inter } from "next/font/google";

// The About timeline is set in "Inter Display" on the reference: the same family at optical size 32. Only /about loads this
// variable instance (the font file is fetched when the timeline text renders), so other pages keep the static Inter weights.
const interDisplay = Inter({
  variable: "--font-inter-display",
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz"],
  display: "swap",
});

export default function AboutLayout({ children }: { children: ReactNode }) {
  // display: contents keeps the wrapper out of the layout; it only carries the font variable.
  return (
    <div className={interDisplay.variable} style={{ display: "contents" }}>
      {children}
    </div>
  );
}

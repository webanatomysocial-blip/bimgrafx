import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import { Header } from "@/components/website/layout/Header/Header";
import { Footer } from "@/components/website/layout/Footer/Footer";
import { OfficeLocations } from "@/components/website/shared/OfficeLocations/OfficeLocations";
import { SkipLink } from "@/components/website/layout/SkipLink/SkipLink";
import { SiteStructuredData } from "@/components/website/shared/SiteStructuredData/SiteStructuredData";
import { SmoothScroll } from "@/components/animations/SmoothScroll/SmoothScroll";
import { PageTransitionProvider } from "@/components/website/transitions/PageTransitionProvider";
import "@/styles/website/website.css";

// Public typography. The admin loads its own fonts in src/app/(admin)/layout.tsx and admin/layout.tsx.
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

// Reference timeline text is "Inter Display": the same family at optical size 32. Only the timeline uses this variable
// instance (--font-inter-display); all other Inter text keeps the static weights above.
const interDisplay = Inter({
  variable: "--font-inter-display",
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Bimgrafx", template: "%s · Bimgrafx" },
};

// Public root layout. Own <html> and <body>, so no admin CSS (Tailwind, shadcn) loads here.
export default function WebsiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable} ${interDisplay.variable}`}>
      <body className="website-body">
        <SiteStructuredData />
        <div className="website-root">
          <SmoothScroll>
            <PageTransitionProvider>
              <SkipLink />
              <Header />
              <main id="main" tabIndex={-1} className="website-main">
                {children}
              </main>
              <OfficeLocations />
              <Footer />
            </PageTransitionProvider>
          </SmoothScroll>
        </div>
      </body>
    </html>
  );
}

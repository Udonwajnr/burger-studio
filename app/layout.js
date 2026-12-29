import { Bowlby_One, Instrument_Sans } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const bowlby = Bowlby_One({ variable: "--font-bowlby", weight: "400", subsets: ["latin"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });

export const metadata = {
  metadataBase: new URL(SITE.url),
  openGraph: { siteName: SITE.name, type: "website" },
  twitter: { card: "summary_large_image" },
  title: { default: "Burger Studio", template: "%s | Burger Studio" },
  description: "Burgers stacked by hand and cooked when you order. Take one apart, change it, and get it delivered.",
};

export const viewport = { themeColor: "#ffefdc" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${bowlby.variable} ${instrument.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}

import { Hanken_Grotesk, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

const hanken = Hanken_Grotesk({
  variable: "--font-sans-next",
  subsets: ["latin"],
});

const instrument = Instrument_Serif({
  variable: "--font-serif-next",
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
});

export const metadata = {
  title: "FIS Trader — A clearer edge in forex",
  description:
    "Forex trading signals and a connected trading journal, built for more intentional trading.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${hanken.variable} ${instrument.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

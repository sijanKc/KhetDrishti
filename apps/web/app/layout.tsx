import type { Metadata } from "next";
import { Noto_Sans_Devanagari, Poppins } from "next/font/google";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

// Load Poppins for English/Latin text
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

// Load Noto Sans Devanagari for Nepali text
const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
});

export const metadata: Metadata = {
  // Update this URL when you deploy KhetDrishti to a real domain
  metadataBase: new URL("http://localhost:3000"),
  title: "KhetDrishti (खेतदृष्टि) — Crop Disease Diagnosis for Nepali Farmers",
  description:
    "Upload a crop leaf photo or describe symptoms to get disease identification, treatment advice, and fertilizer calculation in Nepali.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "KhetDrishti (खेतदृष्टि) — Crop Disease Diagnosis for Nepali Farmers",
    description:
      "बालीको पातको फोटो वा लक्षण दिनुहोस्। रोगको पहिचान, उपचार र मलखादको मात्रा नेपालीमा पाउनुहोस्।",
    type: "website",
    locale: "ne_NP",
    images: [
      {
        url: "/logo.png",
        alt: "KhetDrishti Logo",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ne"
      data-scroll-behavior="smooth"
      className={`${poppins.variable} ${notoDevanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white font-sans text-gray-900">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}

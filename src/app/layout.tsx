import "./globals.css";
import type { Metadata } from "next";
import { IBM_Plex_Sans, Newsreader } from "next/font/google";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/components/Auth";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SITE_URL } from "@/lib/site";

import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';

// UI and figures: IBM Plex Sans, an engineered grotesk with true tabular digits.
const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-plex",
  display: "swap",
  weight: ["400", "500", "600"],
});

// Page titles: Newsreader, a text serif made for news, for a financial-press voice.
const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  weight: ["500", "600"],
  style: ["normal"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AktieKoll – Spåra insiderhandel på Stockholmsbörsen",
    template: "%s – AktieKoll",
  },
  description:
    "Följ insidertransaktioner i realtid. Se vad bolagsledare och styrelsemedlemmar köper och säljer i sina egna bolag – direkt från Finansinspektionen.",
  openGraph: {
    type: "website",
    locale: "sv_SE",
    url: SITE_URL,
    siteName: "AktieKoll",
    title: "AktieKoll – Spåra insiderhandel på Stockholmsbörsen",
    description:
      "Följ insidertransaktioner i realtid. Se vad bolagsledare köper och säljer – direkt från Finansinspektionen.",
  },
  twitter: {
    card: "summary_large_image",
    title: "AktieKoll – Spåra insiderhandel på Stockholmsbörsen",
    description:
      "Följ insidertransaktioner i realtid. Se vad bolagsledare köper och säljer – direkt från Finansinspektionen.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv" className={`${plex.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <head>
        {/* Prevent flash of wrong theme before React hydrates */}
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='light'||(!t&&window.matchMedia('(prefers-color-scheme: light)').matches))document.documentElement.classList.add('light');}catch(e){}})()` }} />
      </head>
      <body className="bg-bg text-ink flex flex-col min-h-screen">
        <ThemeProvider>
          <AuthProvider>
            <a
              href="#innehall"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:font-medium focus:text-bg"
            >
              Hoppa till innehållet
            </a>
            <Header />
            <div id="innehall" className="flex-1">{children}</div>
            <Footer />
          </AuthProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

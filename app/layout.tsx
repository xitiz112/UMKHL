import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/utils";
import "./globals.css";
import { img } from "@/lib/images";

// Fonts are self-hosted (variable woff2, latin subset) so builds never depend on reaching Google Fonts.
// These two serve the admin panel; the public site uses Anek (see app/fonts.ts).
const montserrat = localFont({ src: "./fonts/Montserrat-latin.woff2", variable: "--font-montserrat", display: "swap", preload: false, weight: "400 800" });
const mono = localFont({ src: "./fonts/JetBrainsMono-latin.woff2", variable: "--font-jbmono", display: "swap", preload: false, weight: "400 600" });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: s.seoTitle, template: "%s | UMKHL" },
    description: s.seoDescription,
    openGraph: {
      type: "website",
      siteName: s.siteName,
      title: s.seoTitle,
      description: s.seoDescription,
      images: [{ url: img("headworks-valley.jpg"), width: 1600, height: 1200 }],
    },
    twitter: { card: "summary_large_image", title: s.seoTitle, description: s.seoDescription },
  };
}

export const viewport: Viewport = { themeColor: "#0b1f4b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh bg-white">{children}</body>
    </html>
  );
}

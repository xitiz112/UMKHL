import type { Viewport } from "next";
import { anek } from "@/app/fonts";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { BackToTop } from "@/components/site/BackToTop";
import { getSettings } from "@/lib/settings";

export const viewport: Viewport = { themeColor: "#1b1e52" };

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <div className={`site ${anek.variable}`}>
      <Header companyProfileUrl={s.companyProfileUrl} />
      <main id="main">{children}</main>
      <Footer s={s} />
      <BackToTop />
    </div>
  );
}

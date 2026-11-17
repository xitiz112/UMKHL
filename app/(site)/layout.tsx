import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getSettings } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <>
      <Header companyProfileUrl={s.companyProfileUrl} />
      <main id="main">{children}</main>
      <Footer s={s} />
    </>
  );
}

import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const revalidate = 300;
export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return <LegalPage slug="privacy-policy" />;
}

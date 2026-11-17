import type { Metadata } from "next";
import { LegalPage } from "../legal-page";

export const revalidate = 300;
export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return <LegalPage slug="terms" />;
}

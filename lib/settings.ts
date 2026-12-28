import { cache } from "react";
import { prisma } from "./prisma";

export type SiteSettings = {
  siteName: string;
  tagline: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  footerBlurb: string;
  email: string;
  phone: string;
  address: string;
  officeHours: string;
  siteOfficeAddress: string;
  siteOfficePhone: string;
  siteOfficeEmail: string;
  siteOfficeHours: string;
  mapEmbedUrl: string;
  siteMapEmbedUrl: string;
  companyProfileUrl: string;
  facebook: string;
  linkedin: string;
  youtube: string;
  seoTitle: string;
  seoDescription: string;
  coreValues: string; // one per line: "Title | Description"
  heroMeta: string; // one per line: "Label | Value"
  boundaries: string; // one per line: "Label | Value"
  featureImageCaption: string; // "Small label | Title"
  featuresUpdated: string;
  ctaEyebrow: string;
  ctaTitle: string;
  ctaText: string;
  roadmapIntro: string;
  bankingIntro: string;
  contractingIntro: string;
  companyFacts: string; // one per line: "Label | Value" (empty values are hidden)
};

export const defaultSettings: SiteSettings = {
  siteName: "UMKHL Pvt. Ltd.",
  tagline: "We Believe In Clean Renewable Energy",
  heroEyebrow: "Mewa Khola Hydroelectric Project · 50 MW",
  heroTitle: "We Believe In Clean Renewable Energy",
  heroSubtitle:
    "Harnessing the perennial kinetic energy of Mewa Khola in Taplejung to power Nepal's industrial renaissance, reinforcing national power independence through precision high-head hydraulic engineering.",
  footerBlurb:
    "UMKHL Pvt. Ltd. is the developer of the 50 MW Mewa Khola Hydroelectric Project, a run-of-river scheme in Taplejung, Koshi Province, Nepal.",
  email: "contact@umkhl.com",
  phone: "+977-985-1062550",
  address: "Anamnagar, Kathmandu, Nepal",
  officeHours: "Sunday – Friday, 9:00 AM – 5:00 PM",
  siteOfficeAddress: "Meringden & Mikwakhola, Taplejung, Koshi Province, Nepal",
  siteOfficePhone: "",
  siteOfficeEmail: "",
  siteOfficeHours: "Open Daily / Site Operations Active",
  mapEmbedUrl: "https://www.google.com/maps?q=Anamnagar,+Kathmandu,+Nepal&output=embed",
  siteMapEmbedUrl: "https://www.google.com/maps?q=Taplejung,+Nepal&z=11&output=embed",
  companyProfileUrl: "",
  facebook: "",
  linkedin: "",
  youtube: "",
  seoTitle: "UMKHL | Mewa Khola Hydroelectric Project (50 MW)",
  seoDescription:
    "UMKHL Pvt. Ltd. is developing the 50 MW Mewa Khola run-of-river hydroelectric project in Taplejung, Nepal. Project details, news and contact information.",
  coreValues: [
    "Sustainability | Clean energy built with respect for rivers, forests and the communities that depend on them.",
    "Safety | Every worker goes home safe. Safety is planned into every stage of construction.",
    "Integrity | Transparent reporting to shareholders, lenders, regulators and the public.",
    "Community | Local employment, skills and shared benefits for the people of Taplejung.",
  ].join("\n"),
  heroMeta: ["River Basin | Tamor • Mewa", "Scheme Type | Run-of-River", "PPA Tariff | Signed NEA"].join("\n"),
  boundaries: [
    "Bordering East | Sikkim, India",
    "Bordering West | Sankhuwasabha",
    "Bordering South | Panchthar & Tehrathum",
    "Local Municipalities | Meringden & Mikwakhola",
  ].join("\n"),
  featureImageCaption: "Headrace tunnel | 4.79 km inverted-D tunnel",
  featuresUpdated: "Q1 2025",
  ctaEyebrow: "Direct Project Office Inquiries",
  ctaTitle: "Partner With Nepal's Fast-Track Energy Infrastructure",
  ctaText: "For technical inquiries, EPC subcontracting dossiers, investor relations, and site access coordination in Taplejung.",
  roadmapIntro: "EPC schedule sequence mapped against NEA Power Purchase Agreement statutory targets. Critical path item: 770 m breakthrough connecting Adit-1 with Adit-2.",
  bankingIntro: "Financial closure achieved with a leading commercial banking consortium backing Nepal's sustainable energy framework.",
  companyFacts: [
    "Legal name | United Mewa Khola Hydropower Limited (UMKHL)",
    "Established | ",
    "Company type | ",
    "Registration no. | ",
    "PAN / VAT no. | ",
    "Head office | Anamnagar, Kathmandu, Nepal",
    "Site office | ",
    "Flagship project | Mewa Khola Hydroelectric Project (50 MW)",
    "Business | Hydropower development & generation",
    "Employees | ",
  ].join("\n"),
  contractingIntro: "Six contract lots cover the civil, electromechanical, hydromechanical and transmission works, supervised by Underground Space Engineering Pvt. Ltd. as the Engineer.",
};

/**
 * Settings for the public site. STATIC MODE: returns the built-in defaults above without touching the database.
 * To read the admin-saved settings again, return `getStoredSettings()` here instead.
 */
export const getSettings = cache(async (): Promise<SiteSettings> => defaultSettings);

/** Settings as saved in the database (merged over the defaults). Used by the admin settings screen. */
export const getStoredSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key: "site" } });
    return { ...defaultSettings, ...((row?.value as Partial<SiteSettings> | null) ?? {}) };
  } catch {
    return defaultSettings;
  }
});

/** Parses "Label | Value" lines into pairs. */
export function parsePairs(raw: string) {
  return (raw ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split("|");
      return { label: label.trim(), value: rest.join("|").trim() };
    });
}

export function parseCoreValues(raw: string) {
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { title: title.trim(), description: rest.join("|").trim() };
    });
}

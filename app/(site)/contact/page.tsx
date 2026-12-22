import type { Metadata } from "next";
import { defaultSettings, getSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { PageHero, SectionHeading } from "@/components/site/primitives";
import { ContactForm } from "@/components/site/ContactForm";
import { Offices, type Office } from "@/components/site/Offices";
import home from "@/components/site/home/home.module.css";
import css from "@/components/site/pages.module.css";

export const revalidate = 300;
export const metadata: Metadata = { title: "Contact Us", description: "Get in touch with UMKHL Pvt. Ltd. in Kathmandu or at the Mewa Khola site office in Taplejung, Nepal." };

const tel = (phone: string) => `tel:${phone.split(/[,/]/)[0].replace(/[^+\d]/g, "")}`;

export default async function ContactPage() {
  const s = await getSettings();
  const sitePhone = s.siteOfficePhone || s.phone;
  const siteEmail = s.siteOfficeEmail || s.email;

  const offices: Office[] = [
    {
      title: "Kathmandu head office",
      mapUrl: s.mapEmbedUrl || defaultSettings.mapEmbedUrl,
      details: [
        { label: "Address", value: s.address },
        { label: "Hours", value: s.officeHours || defaultSettings.officeHours },
        { label: "Phone", value: s.phone, href: tel(s.phone) },
        { label: "Email", value: s.email, href: `mailto:${s.email}` },
      ],
    },
    {
      title: "Taplejung site office",
      mapUrl: s.siteMapEmbedUrl || defaultSettings.siteMapEmbedUrl,
      details: [
        { label: "Address", value: s.siteOfficeAddress || defaultSettings.siteOfficeAddress },
        { label: "Hours", value: s.siteOfficeHours || defaultSettings.siteOfficeHours },
        { label: "Phone", value: sitePhone, href: tel(sitePhone) },
        { label: "Email", value: siteEmail, href: `mailto:${siteEmail}` },
      ],
    },
  ];

  return (
    <>
      <PageHero
        title="We’d love to hear from you"
        description="Reach out to our team in Kathmandu or our site office in Taplejung. We are here to answer your questions about the project."
        crumbs={[{ label: "Contact" }]}
        scene="grid"
      />

      <section className={css.section} aria-labelledby="offices-heading">
        <div className="container-x">
          <SectionHeading id="offices-heading" title="Our offices" description="Visit us in Kathmandu, or contact the field team on site. Use Kathmandu for general enquiries and Taplejung for site visits." />
          <Offices offices={offices} />
        </div>
      </section>

      <section className={cn(css.section, css.deep)} aria-labelledby="message-heading">
        <div className={cn("container-x", css.split, css.splitTeam)}>
          <div>
            <h2 id="message-heading" className={home.h2}>Send us a message</h2>
            <p className={home.lead}>Choose the office you need and our team will get back to you.</p>
          </div>
          <div className={css.formPanel}>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import { ArrowRight, Clock, Mail, MapPin, MessageSquareText, Mountain, Phone, Smartphone, type LucideIcon } from "lucide-react";
import { defaultSettings, getSettings } from "@/lib/settings";
import { PageHero } from "@/components/site/primitives";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";
import { cn } from "@/lib/utils";

export const revalidate = 300;
export const metadata: Metadata = { title: "Contact Us", description: "Get in touch with UMKHL Pvt. Ltd. in Kathmandu or at the Mewa Khola site office in Taplejung, Nepal." };

const tel = (phone: string) => `tel:${phone.split(/[,/]/)[0].replace(/[^+\d]/g, "")}`;

type Detail = { Icon: LucideIcon; label: string; value: string; href?: string };
type Office = {
  badge: string;
  title: string;
  mapLabel: string;
  MapIcon: LucideIcon;
  mapUrl: string;
  details: Detail[];
  footnote: string;
  cta: { label: string; href: string };
};

export default async function ContactPage() {
  const s = await getSettings();
  const sitePhone = s.siteOfficePhone || s.phone;
  const siteEmail = s.siteOfficeEmail || s.email;

  const offices: Office[] = [
    {
      badge: "Corporate Office",
      title: "Kathmandu Head Office",
      mapLabel: "Kathmandu Head Office",
      MapIcon: MapPin,
      mapUrl: s.mapEmbedUrl,
      details: [
        { Icon: MapPin, label: "Address", value: s.address },
        { Icon: Clock, label: "Office Hours", value: s.officeHours || defaultSettings.officeHours },
        { Icon: Phone, label: "Phone Numbers", value: s.phone, href: tel(s.phone) },
        { Icon: Mail, label: "Email Address", value: s.email, href: `mailto:${s.email}` },
      ],
      footnote: "Central inquiries & administration",
      cta: { label: "Email Office", href: `mailto:${s.email}` },
    },
    {
      badge: "Project Base Camp",
      title: "Taplejung Site Office",
      mapLabel: "Taplejung Project Site (Mewa Khola)",
      MapIcon: Mountain,
      mapUrl: s.siteMapEmbedUrl || defaultSettings.siteMapEmbedUrl,
      details: [
        { Icon: MapPin, label: "Location", value: s.siteOfficeAddress || defaultSettings.siteOfficeAddress },
        { Icon: Clock, label: "Operating Hours", value: s.siteOfficeHours || defaultSettings.siteOfficeHours },
        { Icon: Smartphone, label: "Site Phone", value: sitePhone, href: tel(sitePhone) },
        { Icon: Mail, label: "Site Email", value: siteEmail, href: `mailto:${siteEmail}` },
      ],
      footnote: "Field coordination & site visits",
      cta: { label: "Call Site Office", href: tel(sitePhone) },
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Get In Touch"
        title="We’d Love to Hear From You"
        description="Reach out to our team in Kathmandu or our site office in Taplejung. We are here to answer your questions about the project."
        crumbs={[{ label: "Contact" }]}
      />

      {/* Offices */}
      <section className="section border-b border-line" aria-labelledby="offices-heading">
        <div className="container-x">
          <Reveal className="mb-10 text-center lg:mb-12">
            <h2 id="offices-heading" className="text-3xl font-bold md:text-[2.25rem]">Our Offices</h2>
            <p className="mt-3 text-sm text-muted md:text-base">Visit us in Kathmandu or connect with our field team on-site in Taplejung.</p>
          </Reveal>
          <div className="grid gap-8 lg:grid-cols-2">
            {offices.map((o, i) => (
              <Reveal key={o.title} delay={i * 120} className="card card-elevated flex flex-col overflow-hidden">
                <OfficeCard office={o} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Message form */}
      <section className="section bg-surface/60" aria-labelledby="message-heading">
        <div className="container-x">
          <Reveal className="card card-elevated mx-auto max-w-3xl px-5 py-10 text-center sm:px-10 md:px-12 md:py-12">
            <Pill Icon={MessageSquareText}>Quick Message</Pill>
            <h2 id="message-heading" className="mt-4 text-3xl font-bold">Send Us a Message</h2>
            <p className="mb-10 mt-3 text-muted">Fill in the form below and our team will get back to you shortly.</p>
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}

function Pill({ children, Icon }: { children: React.ReactNode; Icon?: LucideIcon }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-medium text-brand">
      {Icon && <Icon className="size-3.5" aria-hidden="true" />}
      {children}
    </span>
  );
}

function OfficeCard({ office: o }: { office: Office }) {
  return (
    <>
      <div className="relative h-56 bg-slate-200">
        {o.mapUrl && (
          <iframe
            title={`Map of ${o.title}`}
            src={o.mapUrl}
            className="absolute inset-0 h-full w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
        <span className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 shadow-[var(--shadow-soft)]">
          <o.MapIcon className="size-3.5 text-brand" aria-hidden="true" />
          {o.mapLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-8">
        <div>
          <span className="rounded-md bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand">{o.badge}</span>
        </div>
        <h3 className="mt-5 text-xl font-bold md:text-[1.35rem]">{o.title}</h3>

        <dl className="mb-8 mt-6 space-y-5">
          {o.details.map(({ Icon, label, value, href }) => (
            <div key={label} className="flex items-start gap-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface text-brand ring-1 ring-line">
                <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[0.7rem] font-semibold uppercase tracking-wider text-navy-900">{label}</dt>
                <dd className={cn("break-words text-[0.95rem]", href && label.toLowerCase().includes("email") ? "text-brand" : "text-ink")}>
                  {href ? <a href={href} className="hover:text-brand hover:underline">{value}</a> : value}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-line pt-5">
          <p className="text-xs text-muted">{o.footnote}</p>
          <a href={o.cta.href} className="link-arrow text-xs">
            {o.cta.label}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </>
  );
}

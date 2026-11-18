import { prisma } from "@/lib/prisma";
import { audit, requireUser } from "@/lib/auth";
import { done, fail, str } from "@/lib/admin";
import { defaultSettings, getStoredSettings, type SiteSettings } from "@/lib/settings";
import { AdminPageHeader, Flash, Input, Panel, Textarea } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/client";

export const metadata = { title: "Site Settings" };

const URL_FIELDS: (keyof SiteSettings)[] = ["facebook", "linkedin", "youtube"];

async function save(fd: FormData) {
  "use server";
  const user = await requireUser();
  const value = Object.fromEntries((Object.keys(defaultSettings) as (keyof SiteSettings)[]).map((k) => [k, str(fd, k)])) as SiteSettings;

  if (!value.email || !value.phone || !value.address) fail("/admin/settings", "Email, phone and address are required.");
  for (const k of URL_FIELDS) if (value[k] && !/^https:\/\//.test(value[k])) fail("/admin/settings", `${k} must be an https:// URL.`);
  for (const k of ["mapEmbedUrl", "siteMapEmbedUrl"] as const)
    if (value[k] && !/^https:\/\/(www\.)?google\.[a-z.]+\/maps/.test(value[k])) fail("/admin/settings", "Map embed URLs must be Google Maps links.");
  if (value.companyProfileUrl && !/^(https:\/\/|\/)/.test(value.companyProfileUrl)) fail("/admin/settings", "Company profile URL must start with https:// or /.");

  await prisma.siteSetting.upsert({ where: { key: "site" }, update: { value }, create: { key: "site", value } });
  await audit(user.id, "updated", "Settings");
  done("/admin/settings", "Settings saved");
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const s = await getStoredSettings();
  return (
    <>
      <AdminPageHeader title="Site Settings" description="Contact details, hero copy, social links and SEO defaults." />
      <Flash {...sp} />
      <form action={save} className="space-y-6">
        <Panel title="Hero (home page)">
          <div className="grid gap-5">
            <input type="hidden" name="heroEyebrow" value={s.heroEyebrow} />
            <Input label="Headline" name="heroTitle" defaultValue={s.heroTitle} required />
            <Textarea label="Sub-heading" name="heroSubtitle" defaultValue={s.heroSubtitle} rows={2} className="[&_textarea]:min-h-0" />
            <Textarea label="Hero facts" name="heroMeta" defaultValue={s.heroMeta} rows={3} className="[&_textarea]:min-h-0" hint="One per line: Label | Value" />
          </div>
        </Panel>
        <Panel title="Home page sections">
          <div className="grid gap-5 md:grid-cols-2">
            <Textarea label="About: borders & municipalities" name="boundaries" defaultValue={s.boundaries} rows={4} className="md:col-span-2 [&_textarea]:min-h-0" hint="One per line: Label | Value" />
            <Input label="Features image caption" name="featureImageCaption" defaultValue={s.featureImageCaption} hint="Small label | Title" />
            <Input label="Features 'Updated' label" name="featuresUpdated" defaultValue={s.featuresUpdated} />
            <Textarea label="Roadmap intro" name="roadmapIntro" defaultValue={s.roadmapIntro} rows={2} className="md:col-span-2 [&_textarea]:min-h-0" />
            <Textarea label="Banking partners intro" name="bankingIntro" defaultValue={s.bankingIntro} rows={2} className="[&_textarea]:min-h-0" />
            <Textarea label="Contracting partners intro" name="contractingIntro" defaultValue={s.contractingIntro} rows={2} className="[&_textarea]:min-h-0" />
            <Input label="CTA eyebrow" name="ctaEyebrow" defaultValue={s.ctaEyebrow} />
            <Input label="CTA title" name="ctaTitle" defaultValue={s.ctaTitle} />
            <Textarea label="CTA text" name="ctaText" defaultValue={s.ctaText} rows={2} className="md:col-span-2 [&_textarea]:min-h-0" />
          </div>
        </Panel>
        <Panel title="Company & contact">
          <div className="grid gap-5 md:grid-cols-2">
            <Input label="Company name" name="siteName" defaultValue={s.siteName} />
            <Input label="Tagline" name="tagline" defaultValue={s.tagline} />
            <Input label="Email" name="email" type="email" defaultValue={s.email} required />
            <Input label="Phone" name="phone" defaultValue={s.phone} required />
            <Input label="Head office address" name="address" defaultValue={s.address} required />
            <Input label="Head office hours" name="officeHours" defaultValue={s.officeHours} />
            <Input label="Head office map embed URL" name="mapEmbedUrl" defaultValue={s.mapEmbedUrl} hint="Google Maps → Share → Embed a map → copy the src URL." />
            <Input label="Site office address" name="siteOfficeAddress" defaultValue={s.siteOfficeAddress} hint="Shown on the contact page." />
            <Input label="Site office hours" name="siteOfficeHours" defaultValue={s.siteOfficeHours} />
            <Input label="Site office phone" name="siteOfficePhone" defaultValue={s.siteOfficePhone} hint="Optional. Falls back to the main phone." />
            <Input label="Site office email" name="siteOfficeEmail" type="email" defaultValue={s.siteOfficeEmail} hint="Optional. Falls back to the main email." />
            <Input label="Site office map embed URL" name="siteMapEmbedUrl" defaultValue={s.siteMapEmbedUrl} className="md:col-span-2" hint="Google Maps embed src for the Taplejung site." />
            <Input label="Company profile URL" name="companyProfileUrl" defaultValue={s.companyProfileUrl} className="md:col-span-2" hint="Link for the header 'Company Profile' button, e.g. a document from Downloads (/uploads/…). Defaults to the Downloads page." />
            <Textarea label="Footer blurb" name="footerBlurb" defaultValue={s.footerBlurb} rows={2} className="md:col-span-2 [&_textarea]:min-h-0" />
          </div>
        </Panel>
        <Panel title="Company at a glance" description="Facts table on the Company Profile page. One per line: Label | Value. Rows with an empty value are hidden.">
          <Textarea label="Facts" name="companyFacts" defaultValue={s.companyFacts} rows={10} />
        </Panel>
        <Panel title="Core values" description="Shown on the Company Profile page. One per line in the format: Title | Description">
          <Textarea label="Values" name="coreValues" defaultValue={s.coreValues} rows={6} />
        </Panel>
        <Panel title="Social media">
          <div className="grid gap-5 md:grid-cols-3">
            <Input label="Facebook" name="facebook" defaultValue={s.facebook} placeholder="https://facebook.com/…" />
            <Input label="LinkedIn" name="linkedin" defaultValue={s.linkedin} placeholder="https://linkedin.com/company/…" />
            <Input label="YouTube" name="youtube" defaultValue={s.youtube} placeholder="https://youtube.com/@…" />
          </div>
        </Panel>
        <Panel title="SEO defaults">
          <div className="grid gap-5">
            <Input label="Default title" name="seoTitle" defaultValue={s.seoTitle} maxLength={70} />
            <Textarea label="Default meta description" name="seoDescription" defaultValue={s.seoDescription} rows={2} maxLength={160} className="[&_textarea]:min-h-0" />
          </div>
        </Panel>
        <div className="sticky bottom-4 flex justify-end">
          <div className="rounded-full bg-white p-1.5 shadow-[var(--shadow-lift)]"><SubmitButton>Save settings</SubmitButton></div>
        </div>
      </form>
    </>
  );
}

/* Seeds the database with the reference content from the current UMKHL website.
 * Safe to re-run: existing records are left untouched. */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { applyHomeContent } from "./apply-home-content";
import { GALLERY, PROJECT_OVERVIEW, SALIENT_FEATURES } from "./salient-features";

const prisma = new PrismaClient();

const ABOUT = `## Who we are

Mewa Khola Hydroelectric Project (MeKHP) is a run-of-River (RoR) type project with an installed capacity of **50 MW** using a design discharge of **30.48 m³/s** and gross head of **206.60 m**, located in Taplejung district of Province 1 (now Koshi Province, previously Mechi zone in the Eastern Development Region) of Nepal.

The district is bordered by India in the east and north, Sankhuwasabha in the west, and Panchthar and Terhathum districts in the south.

UMKHL Pvt. Ltd. is developing the project to add clean, renewable electricity to Nepal's national grid through a 132 kV transmission line.`;

const PROJECT = PROJECT_OVERVIEW;

const VISION = `To be a trusted developer of clean, renewable hydropower that strengthens Nepal's energy security and benefits local communities.`;
const MISSION = `To build and operate the Mewa Khola Hydroelectric Project safely, responsibly and efficiently, delivering reliable clean energy to the national grid and lasting value to shareholders and the people of Taplejung.`;

const PRIVACY = `This website is operated by UMKHL Pvt. Ltd.

## Information we collect
When you use our contact form we collect the details you provide (name, email, phone number and message). We use them only to respond to your enquiry.

## Cookies
This website uses only cookies that are strictly necessary for it to function.

## Your rights
You can ask us to access, correct or delete your personal data by emailing contact@umkhl.com.

_Please review this policy with your legal advisor before publishing._`;

const TERMS = `By using this website you agree to these terms.

## Content
Information on this website is provided for general information about UMKHL Pvt. Ltd. and the Mewa Khola Hydroelectric Project. While we aim to keep it accurate and up to date, we make no warranties about its completeness or accuracy.

## Intellectual property
All content, including text, photographs and logos, is the property of UMKHL Pvt. Ltd. unless stated otherwise.

_Please review these terms with your legal advisor before publishing._`;

async function main() {
  // Admin user
  if ((await prisma.user.count()) === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@umkhl.com").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "ChangeMe!2026";
    await prisma.user.create({ data: { name: "Site Admin", email, role: "SUPER_ADMIN", passwordHash: await bcrypt.hash(password, 12) } });
    console.log(`✔ Created super admin ${email} (change the password after first login)`);
  }

  // Pages
  const pages = [
    { slug: "about", title: "About Us", content: ABOUT },
    { slug: "vision", title: "Vision", content: VISION },
    { slug: "mission", title: "Mission", content: MISSION },
    { slug: "project", title: "Project Overview", content: PROJECT },
    { slug: "privacy-policy", title: "Privacy Policy", content: PRIVACY },
    { slug: "terms", title: "Terms of Use", content: TERMS },
  ];
  for (const p of pages) await prisma.page.upsert({ where: { slug: p.slug }, update: {}, create: p });

  // Key stats
  if ((await prisma.stat.count()) === 0) {
    await prisma.stat.createMany({
      data: [
        { label: "Installed capacity", value: "50", unit: "MW", icon: "zap", order: 0 },
        { label: "Gross head", value: "206.60", unit: "m", icon: "mountain", description: "Rated net head 193.25 m.", order: 1 },
        { label: "Design discharge", value: "30.48", unit: "m³/s", icon: "droplets", order: 2 },
        { label: "Transmission line", value: "132", unit: "kV", icon: "cable", order: 3 },
      ],
    });
  }

  // Salient features from the October 2024 progress report
  if ((await prisma.salientFeature.count()) === 0) {
    await prisma.salientFeature.createMany({
      data: SALIENT_FEATURES.map((f, i) => ({ ...f, order: i })),
    });
  }

  // Milestones (dates to be confirmed by UMKHL)
  if ((await prisma.milestone.count()) === 0) {
    await prisma.milestone.createMany({
      data: [
        { title: "Survey & licensing", status: "COMPLETED", description: "Feasibility studies and generation licence.", order: 0 },
        { title: "Financial closure", status: "COMPLETED", description: "Project financing secured with a consortium of banks.", order: 1 },
        { title: "Construction", status: "IN_PROGRESS", description: "Headworks, headrace tunnel and powerhouse works.", order: 2 },
        { title: "Commercial operation", status: "UPCOMING", description: "Grid connection and commercial operation date (COD).", order: 3 },
      ],
    });
  }

  // News categories
  const cats = [
    { name: "News", slug: "news" },
    { name: "Notice", slug: "notice" },
    { name: "Press Release", slug: "press-release" },
    { name: "CSR", slug: "csr" },
  ];
  for (const c of cats) await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });

  // One welcome post (the spam posts on the old site are intentionally NOT migrated)
  if ((await prisma.post.count()) === 0) {
    const news = await prisma.category.findUnique({ where: { slug: "news" } });
    await prisma.post.create({
      data: {
        title: "Welcome to the new UMKHL website",
        slug: "welcome-to-the-new-umkhl-website",
        excerpt: "Our redesigned website brings together project information, news, notices and documents about the Mewa Khola Hydroelectric Project.",
        content:
          "We're pleased to launch the new UMKHL website.\n\nHere you'll find an overview of the **50 MW Mewa Khola Hydroelectric Project**, its salient features, photos from the project site, and the latest news and notices.\n\nFor enquiries, please use our [contact page](/contact).",
        coverUrl: "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/headworks-valley.jpg",
        status: "PUBLISHED",
        publishedAt: new Date(),
        categoryId: news?.id,
      },
    });
  }

  // Gallery album with photos of the project site
  if ((await prisma.album.count()) === 0) {
    await prisma.album.create({
      data: {
        title: "Project site",
        slug: "construction-site",
        description: "Headworks, settling basins, headrace tunnel, powerhouse and switchyard of the Mewa Khola Hydroelectric Project.",
        coverUrl: "https://f0ezsjw4wzaawgxf.public.blob.vercel-storage.com/images/headworks-valley.jpg",
        media: { create: GALLERY.map((m, i) => ({ ...m, order: i })) },
      },
    });
  }

  await applyHomeContent(prisma);
  console.log("✔ Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

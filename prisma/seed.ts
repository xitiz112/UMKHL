/* Seeds the database with the reference content from the current UMKHL website.
 * Safe to re-run: existing records are left untouched. */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { applyHomeContent } from "./apply-home-content";

const prisma = new PrismaClient();

const ABOUT = `## Who we are

Mewa Khola Hydroelectric Project (MeKHP) is a run-of-River (RoR) type project with an installed capacity of **50 MW** using a design discharge of **33.0 m³/sec** and gross head of **198.78 m**, located in Taplejung district of Province 1 (now Koshi Province, previously Mechi zone in the Eastern Development Region) of Nepal.

The district is bordered by India in the east and north, Sankhuwasabha in the west, and Panchthar and Terhathum districts in the south.

UMKHL Pvt. Ltd. is developing the project to add clean, renewable electricity to Nepal's national grid through a 132 kV transmission line.`;

const PROJECT = `The Mewa Khola Hydroelectric Project is a **run-of-river** scheme on the Mewa Khola in Taplejung district, eastern Nepal. Water is diverted at the headworks, conveyed through a headrace tunnel and dropped through a gross head of **198.78 m** to the powerhouse, generating up to **50 MW** with a design discharge of **33.0 m³/s**.

Power is evacuated to the national grid through a **132 kV transmission line**.`;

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
        { label: "Gross head", value: "198.78", unit: "m", icon: "mountain", order: 1 },
        { label: "Design discharge", value: "33.0", unit: "m³/s", icon: "droplets", order: 2 },
        { label: "Transmission line", value: "132", unit: "kV", icon: "cable", order: 3 },
      ],
    });
  }

  // Salient features (only values confirmed on the current website; add the rest from the admin panel)
  if ((await prisma.salientFeature.count()) === 0) {
    await prisma.salientFeature.createMany({
      data: [
        { group: "General", parameter: "Project name", value: "Mewa Khola Hydroelectric Project (MeKHP)", order: 0 },
        { group: "General", parameter: "Project type", value: "Run-of-river (RoR)", highlight: true, order: 1 },
        { group: "General", parameter: "River", value: "Mewa Khola", order: 2 },
        { group: "Location", parameter: "District", value: "Taplejung", highlight: true, order: 3 },
        { group: "Location", parameter: "Province", value: "Koshi Province (formerly Province 1)", order: 4 },
        { group: "Hydrology", parameter: "Design discharge", value: "33.0", unit: "m³/s", order: 5 },
        { group: "Generation", parameter: "Installed capacity", value: "50", unit: "MW", highlight: true, order: 6 },
        { group: "Generation", parameter: "Gross head", value: "198.78", unit: "m", order: 7 },
        { group: "Transmission", parameter: "Transmission line voltage", value: "132", unit: "kV", highlight: true, order: 8 },
      ],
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
        coverUrl: "/images/river.jpg",
        status: "PUBLISHED",
        publishedAt: new Date(),
        categoryId: news?.id,
      },
    });
  }

  // Gallery album with photos from the current website
  if ((await prisma.album.count()) === 0) {
    await prisma.album.create({
      data: {
        title: "Construction site",
        slug: "construction-site",
        description: "Headworks, tunnel and powerhouse construction on the Mewa Khola.",
        coverUrl: "/images/site3.jpg",
        media: {
          create: [
            { url: "/images/site3.jpg", caption: "Desander and headworks beside the Mewa Khola", order: 0 },
            { url: "/images/tunnel.jpg", caption: "Inside the headrace tunnel", order: 1 },
            { url: "/images/site4.jpg", caption: "Headworks structure under construction", order: 2 },
            { url: "/images/river.jpg", caption: "The Mewa Khola at the headworks", order: 3 },
            { url: "/images/site1.jpg", caption: "Powerhouse area works", order: 4 },
            { url: "/images/site2.jpg", caption: "Reinforcement and formwork", order: 5 },
            { url: "/images/mountains.jpg", caption: "Forested hills above the project site", order: 6 },
          ],
        },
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

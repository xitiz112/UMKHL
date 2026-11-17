/* Applies the home page design content to the database (idempotent).
 * Run with: npx tsx --env-file=.env prisma/apply-home-content.ts
 * It is also called from seed.ts for fresh installs. */
import { PrismaClient } from "@prisma/client";
import { ABOUT_V2, HOME_STATS, KEY_FEATURES, MILESTONES, NEWS, NEWS_CATEGORIES, PARTNERS, TEAM } from "./content";

export async function applyHomeContent(prisma: PrismaClient) {
  // About text (only replaces the original seeded version, never an admin edit)
  const about = await prisma.page.findUnique({ where: { slug: "about" } });
  if (about && about.content.startsWith("## Who we are")) {
    await prisma.page.update({ where: { slug: "about" }, data: { content: ABOUT_V2 } });
  }

  // Stats: home cards first (order 0–3), existing project figures after them
  for (const [i, s] of HOME_STATS.entries()) {
    const existing = await prisma.stat.findFirst({ where: { label: s.label } });
    if (!existing) {
      await prisma.stat.updateMany({ where: { order: i }, data: { order: { increment: 10 } } });
      await prisma.stat.create({ data: { ...s, order: i } });
    }
  }

  if ((await prisma.keyFeature.count()) === 0) {
    await prisma.keyFeature.createMany({ data: KEY_FEATURES.map((f, i) => ({ ...f, order: i })) });
  }

  // Milestones: replace the original 4 placeholder milestones with the design roadmap
  const titles = (await prisma.milestone.findMany({ select: { title: true } })).map((m) => m.title).sort().join("|");
  const placeholder = ["Commercial operation", "Construction", "Financial closure", "Survey & licensing"].join("|");
  if (titles === "" || titles === placeholder) {
    await prisma.milestone.deleteMany();
    await prisma.milestone.createMany({ data: MILESTONES.map((m, i) => ({ ...m, order: i })) });
  }

  if ((await prisma.partner.count()) === 0) {
    await prisma.partner.createMany({ data: PARTNERS.map((p, i) => ({ ...p, order: i })) });
  }

  if ((await prisma.teamMember.count()) === 0) {
    await prisma.teamMember.createMany({ data: TEAM.map((m, i) => ({ ...m, order: i })) });
  }

  for (const c of NEWS_CATEGORIES) await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
  for (const n of NEWS) {
    if (await prisma.post.findUnique({ where: { slug: n.slug } })) continue;
    const cat = await prisma.category.findUnique({ where: { slug: n.category } });
    await prisma.post.create({
      data: { title: n.title, slug: n.slug, excerpt: n.excerpt, content: n.excerpt, status: "PUBLISHED", publishedAt: new Date(n.date), categoryId: cat?.id },
    });
  }
}

// Allow running directly
if (process.argv[1]?.endsWith("apply-home-content.ts")) {
  const prisma = new PrismaClient();
  applyHomeContent(prisma)
    .then(() => console.log("✔ Home content applied"))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}

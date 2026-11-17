import { prisma } from "./prisma";

/** Visible posts: published (or scheduled) with a publish date in the past. */
export function visiblePostWhere() {
  return {
    status: { in: ["PUBLISHED", "SCHEDULED"] as ("PUBLISHED" | "SCHEDULED")[] },
    publishedAt: { lte: new Date() },
  };
}

export async function getPage(slug: string) {
  try {
    return await prisma.page.findUnique({ where: { slug } });
  } catch {
    return null;
  }
}

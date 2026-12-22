import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { deleteUpload } from "@/lib/storage";
import { type Actor, type RawInput, applyFileChange, type FileChange, flag, nextOrder, notFound, oneOf, order, orNotFound, record, text, textOrEmpty, textOrNull, urlOrNull, validate } from "./core";

/* ───────── Team members ───────── */

export const teamMemberSchema = z.object({
  name: text("Name", { max: 100 }),
  designation: text("Designation", { max: 120 }),
  group: oneOf(["BOARD", "MANAGEMENT", "TECHNICAL"], "BOARD"),
  badge: textOrNull(40),
  bio: textOrNull(3000),
  order,
  active: flag(true),
});
export type TeamMemberInput = z.input<typeof teamMemberSchema> | RawInput;

export const teamMembers = {
  list: () => prisma.teamMember.findMany({ orderBy: [{ group: "asc" }, { order: "asc" }] }),
  listActive: () => prisma.teamMember.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
  get: (id: string) => prisma.teamMember.findUnique({ where: { id } }),

  async create(input: TeamMemberInput, actor: Actor, photo?: FileChange) {
    const { order: o, ...data } = validate(teamMemberSchema, input);
    const upload = await applyFileChange(null, photo, "image");
    const m = await prisma.teamMember.create({
      data: { ...data, photoUrl: upload?.url ?? null, order: o ?? (await nextOrder(prisma.teamMember.aggregate({ where: { group: data.group }, _max: { order: true } }))) },
    });
    await record(actor, "created", "TeamMember", m.id);
    return m;
  },

  async update(id: string, input: TeamMemberInput, actor: Actor, photo?: FileChange) {
    const { order: o, ...data } = validate(teamMemberSchema, input);
    const existing = await prisma.teamMember.findUnique({ where: { id } });
    if (!existing) throw notFound("Team member");
    const upload = await applyFileChange(existing.photoUrl, photo, "image");
    const m = await prisma.teamMember.update({
      where: { id },
      data: { ...data, ...(o !== undefined && { order: o }), ...(upload !== undefined && { photoUrl: upload?.url ?? null }) },
    });
    await record(actor, "updated", "TeamMember", id);
    return m;
  },

  async remove(id: string, actor: Actor) {
    const m = await orNotFound("Team member", () => prisma.teamMember.delete({ where: { id } }));
    await deleteUpload(m.photoUrl);
    await record(actor, "deleted", "TeamMember", id);
  },
};

/* ───────── Partners (banks & contractors) ───────── */

export const partnerSchema = z.object({
  name: text("Name", { max: 120 }),
  type: oneOf(["BANK", "CONTRACTOR"], "BANK"),
  shortName: textOrEmpty(20),
  role: textOrEmpty(80),
  description: textOrEmpty(400),
  tag: textOrEmpty(40),
  website: urlOrNull("Website"),
  order,
  active: flag(true),
});
export type PartnerInput = z.input<typeof partnerSchema> | RawInput;

export const partners = {
  list: () => prisma.partner.findMany({ orderBy: [{ type: "asc" }, { order: "asc" }] }),
  listActive: () => prisma.partner.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
  get: (id: string) => prisma.partner.findUnique({ where: { id } }),

  async create(input: PartnerInput, actor: Actor, logo?: FileChange) {
    const { order: o, ...data } = validate(partnerSchema, input);
    const upload = await applyFileChange(null, logo, "image");
    const p = await prisma.partner.create({
      data: { ...data, logoUrl: upload?.url ?? null, order: o ?? (await nextOrder(prisma.partner.aggregate({ where: { type: data.type }, _max: { order: true } }))) },
    });
    await record(actor, "created", "Partner", p.id);
    return p;
  },

  async update(id: string, input: PartnerInput, actor: Actor, logo?: FileChange) {
    const { order: o, ...data } = validate(partnerSchema, input);
    const existing = await prisma.partner.findUnique({ where: { id } });
    if (!existing) throw notFound("Partner");
    const upload = await applyFileChange(existing.logoUrl, logo, "image");
    const p = await prisma.partner.update({
      where: { id },
      data: { ...data, ...(o !== undefined && { order: o }), ...(upload !== undefined && { logoUrl: upload?.url ?? null }) },
    });
    await record(actor, "updated", "Partner", id);
    return p;
  },

  async remove(id: string, actor: Actor) {
    const p = await orNotFound("Partner", () => prisma.partner.delete({ where: { id } }));
    await deleteUpload(p.logoUrl);
    await record(actor, "deleted", "Partner", id);
  },
};

/* ───────── Pages (about, vision, mission, project, legal) ─────────
   Page slugs are fixed because the site's routes depend on them, so pages are edited, not created or deleted. */

export const pageSchema = z.object({
  title: text("Title", { max: 120 }),
  content: textOrEmpty(100000),
  seoTitle: textOrNull(70),
  seoDescription: textOrNull(160),
});
export type PageInput = z.input<typeof pageSchema> | RawInput;

export const pages = {
  list: () => prisma.page.findMany({ orderBy: { title: "asc" } }),
  get: (id: string) => prisma.page.findUnique({ where: { id } }),
  getBySlug: (slug: string) => prisma.page.findUnique({ where: { slug } }),

  async update(id: string, input: PageInput, actor: Actor) {
    const data = validate(pageSchema, input);
    const p = await orNotFound("Page", () => prisma.page.update({ where: { id }, data }));
    await record(actor, "updated", "Page", id);
    return p;
  },
};

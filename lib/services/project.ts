import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ICON_NAMES } from "@/components/site/icons";
import { type Actor, type RawInput, flag, nextOrder, oneOf, order, orNotFound, record, text, textOrEmpty, textOrNull, validate } from "./core";

const icon = z.preprocess((v) => (typeof v === "string" && ICON_NAMES.includes(v) ? v : "zap"), z.string());

/* ───────── Milestones ───────── */

export const milestoneSchema = z.object({
  title: text("Title", { max: 120 }),
  dateLabel: textOrEmpty(40),
  metric: textOrEmpty(60),
  gate: textOrEmpty(80),
  gateDetail: textOrEmpty(120),
  status: oneOf(["COMPLETED", "IN_PROGRESS", "UPCOMING"], "UPCOMING"),
  description: textOrNull(2000),
  order,
});
export type MilestoneInput = z.input<typeof milestoneSchema> | RawInput;

export const milestones = {
  list: () => prisma.milestone.findMany({ orderBy: { order: "asc" } }),
  get: (id: string) => prisma.milestone.findUnique({ where: { id } }),

  async create(input: MilestoneInput, actor: Actor) {
    const { order: o, ...data } = validate(milestoneSchema, input);
    const m = await prisma.milestone.create({ data: { ...data, order: o ?? (await nextOrder(prisma.milestone.aggregate({ _max: { order: true } }))) } });
    await record(actor, "created", "Milestone", m.id);
    return m;
  },

  async update(id: string, input: MilestoneInput, actor: Actor) {
    const { order: o, ...data } = validate(milestoneSchema, input);
    const m = await orNotFound("Milestone", () => prisma.milestone.update({ where: { id }, data: { ...data, ...(o !== undefined && { order: o }) } }));
    await record(actor, "updated", "Milestone", id);
    return m;
  },

  async remove(id: string, actor: Actor) {
    await orNotFound("Milestone", () => prisma.milestone.delete({ where: { id } }));
    await record(actor, "deleted", "Milestone", id);
  },
};

/* ───────── Stats (headline figures) ───────── */

export const statSchema = z.object({
  label: text("Label", { max: 60 }),
  value: text("Value", { max: 30 }),
  unit: textOrEmpty(20),
  description: textOrEmpty(300),
  icon,
  order,
});
export type StatInput = z.input<typeof statSchema> | RawInput;

export const stats = {
  list: (limit?: number) => prisma.stat.findMany({ orderBy: { order: "asc" }, take: limit }),
  get: (id: string) => prisma.stat.findUnique({ where: { id } }),

  async create(input: StatInput, actor: Actor) {
    const { order: o, ...data } = validate(statSchema, input);
    const s = await prisma.stat.create({ data: { ...data, order: o ?? (await nextOrder(prisma.stat.aggregate({ _max: { order: true } }))) } });
    await record(actor, "created", "Stat", s.id);
    return s;
  },

  async update(id: string, input: StatInput, actor: Actor) {
    const { order: o, ...data } = validate(statSchema, input);
    const s = await orNotFound("Stat", () => prisma.stat.update({ where: { id }, data: { ...data, ...(o !== undefined && { order: o }) } }));
    await record(actor, "updated", "Stat", id);
    return s;
  },

  async remove(id: string, actor: Actor) {
    await orNotFound("Stat", () => prisma.stat.delete({ where: { id } }));
    await record(actor, "deleted", "Stat", id);
  },
};

/* ───────── Key features (home page cards) ───────── */

export const keyFeatureSchema = z.object({
  title: text("Title", { max: 80 }),
  description: textOrEmpty(400),
  icon,
  order,
});
export type KeyFeatureInput = z.input<typeof keyFeatureSchema> | RawInput;

export const keyFeatures = {
  list: (limit?: number) => prisma.keyFeature.findMany({ orderBy: { order: "asc" }, take: limit }),
  get: (id: string) => prisma.keyFeature.findUnique({ where: { id } }),

  async create(input: KeyFeatureInput, actor: Actor) {
    const { order: o, ...data } = validate(keyFeatureSchema, input);
    const f = await prisma.keyFeature.create({ data: { ...data, order: o ?? (await nextOrder(prisma.keyFeature.aggregate({ _max: { order: true } }))) } });
    await record(actor, "created", "KeyFeature", f.id);
    return f;
  },

  async update(id: string, input: KeyFeatureInput, actor: Actor) {
    const { order: o, ...data } = validate(keyFeatureSchema, input);
    const f = await orNotFound("Key feature", () => prisma.keyFeature.update({ where: { id }, data: { ...data, ...(o !== undefined && { order: o }) } }));
    await record(actor, "updated", "KeyFeature", id);
    return f;
  },

  async remove(id: string, actor: Actor) {
    await orNotFound("Key feature", () => prisma.keyFeature.delete({ where: { id } }));
    await record(actor, "deleted", "KeyFeature", id);
  },
};

/* ───────── Salient features (technical data table) ───────── */

export const salientFeatureSchema = z.object({
  group: text("Group", { max: 60 }),
  parameter: text("Parameter", { max: 120 }),
  value: text("Value", { max: 200 }),
  unit: textOrEmpty(30),
  highlight: flag(false),
  order,
});
export type SalientFeatureInput = z.input<typeof salientFeatureSchema> | RawInput;

export const salientFeatures = {
  list: () => prisma.salientFeature.findMany({ orderBy: { order: "asc" } }),
  get: (id: string) => prisma.salientFeature.findUnique({ where: { id } }),

  async create(input: SalientFeatureInput, actor: Actor) {
    const { order: o, ...data } = validate(salientFeatureSchema, input);
    const f = await prisma.salientFeature.create({ data: { ...data, order: o ?? (await nextOrder(prisma.salientFeature.aggregate({ _max: { order: true } }))) } });
    await record(actor, "created", "SalientFeature", f.id);
    return f;
  },

  async update(id: string, input: SalientFeatureInput, actor: Actor) {
    const { order: o, ...data } = validate(salientFeatureSchema, input);
    const f = await orNotFound("Salient feature", () => prisma.salientFeature.update({ where: { id }, data: { ...data, ...(o !== undefined && { order: o }) } }));
    await record(actor, "updated", "SalientFeature", id);
    return f;
  },

  async remove(id: string, actor: Actor) {
    await orNotFound("Salient feature", () => prisma.salientFeature.delete({ where: { id } }));
    await record(actor, "deleted", "SalientFeature", id);
  },
};

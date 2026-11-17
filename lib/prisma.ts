import { Prisma, PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/** True if a cached client was created before the latest `prisma generate` (e.g. new models added). */
function isStale(client: PrismaClient) {
  return Object.values(Prisma.ModelName).some((model) => {
    const delegate = model.charAt(0).toLowerCase() + model.slice(1);
    return !(delegate in client);
  });
}

function createClient() {
  return new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"] });
}

let client = globalForPrisma.prisma;
if (!client || isStale(client)) {
  // In dev, hot reloads keep the old client on globalThis; replace it after schema changes.
  if (client) void client.$disconnect().catch(() => {});
  client = createClient();
}

export const prisma = client;

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

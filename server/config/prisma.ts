import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

const isProduction = process.env.NODE_ENV === "production";

const prismaLogOptions = isProduction
  ? (["error", "warn"] as const)
  : (["query", "info", "warn", "error"] as const);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: [...prismaLogOptions],
  });

if (!isProduction) {
  globalForPrisma.prisma = prisma;
}

console.log(
  `[PRISMA] Environment: ${process.env.NODE_ENV ?? "undefined"}`,
  `| Query logging: ${isProduction ? "OFF" : "ON"}`,
);

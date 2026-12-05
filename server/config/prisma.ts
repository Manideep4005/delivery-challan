import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  queryListenerRegistered?: boolean;
};

const isProduction = process.env.NODE_ENV === "production";

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: isProduction
      ? ["error", "warn"]
      : ["error", "warn", { emit: "event", level: "query" }],
  });

if (!isProduction) {
  globalForPrisma.prisma = prisma;

  if (!globalForPrisma.queryListenerRegistered) {
    prisma.$on("query", (event) => {
      console.log(`[PRISMA QUERY] ${event.duration} ms`);
      console.log(`[SQL] ${event.query}`);
    });

    globalForPrisma.queryListenerRegistered = true;
  }
}

console.log(
  `[PRISMA] Environment: ${process.env.NODE_ENV ?? "undefined"}`,
  `| Query logging: ${isProduction ? "OFF" : "ON"}`,
);

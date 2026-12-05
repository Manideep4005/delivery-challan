import { prisma } from "../config/prisma.js";
import type { z } from "zod";
import { companySettingsSchema } from "../validators/challan.validator.js";

type CompanySettingsInput = z.infer<typeof companySettingsSchema>;

export async function getCompanySettings() {
  return prisma.companySettings.findUnique({
    where: {
      id: "default",
    },
  });
}

export async function updateCompanySettings(data: CompanySettingsInput) {
  return prisma.companySettings.upsert({
    where: {
      id: "default",
    },
    create: {
      id: "default",
      ...data,
    },
    update: data,
  });
}

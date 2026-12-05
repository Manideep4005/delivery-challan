import { z } from "zod";

const deliveryEntrySchema = z.object({
  trips: z.number().int().positive(),
  location: z.string().trim().min(1),
  deliveryDate: z.coerce.date(),
  voucherNumbers: z.string().nullable().optional(),
});

const tankerSchema = z.object({
  tankerNumber: z.string().trim().min(1),
  capacityKL: z.number().positive(),
  item: z.string().trim().min(1).default("STP"),
  entries: z.array(deliveryEntrySchema).min(1),
});

export const challanSchema = z.object({
  dcNumber: z.string().trim().min(1),
  challanDate: z.coerce.date(),
  customerName: z.string().trim().min(1),
  customerAddress: z.string().trim().min(1),
  gstNumber: z.string().nullable().optional(),
  tankers: z.array(tankerSchema).min(1),
});

export const companySettingsSchema = z.object({
  companyName: z.string().trim().min(1),
  operatingAs: z.string().nullable().optional(),
  logoUrl: z.string().url().nullable().optional(),
  certifications: z.string().nullable().optional(),
  registeredOffice: z.string().nullable().optional(),
  cin: z.string().nullable().optional(),
  udyam: z.string().nullable().optional(),
  startupIndia: z.string().nullable().optional(),
});

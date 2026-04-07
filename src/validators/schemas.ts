import z from "zod";
import type { promoCodesTable } from "../db/schema";

const codeSchema = z
  .string()
  .min(1)
  .max(50)
  .regex(/^[A-Z0-9]+$/);

export const createPromoCodeSchema = z.object({
  code: codeSchema,
  discount: z.int().min(0).max(100),
  max_activations: z.int().min(1).nullable(),
  expires_at: z.coerce.date().min(new Date()),
});

export const activatePromoCodeSchema = z.object({
  code: codeSchema,
  email: z.email(),
});

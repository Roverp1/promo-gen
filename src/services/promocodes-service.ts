import { desc, eq } from "drizzle-orm";
import db from "../db/connection";
import { promoCodesTable } from "../db/schema";

type PromoCode = typeof promoCodesTable.$inferSelect;
type NewPromoCode = typeof promoCodesTable.$inferInsert;

export const createPromoCode = async ({
  code,
  discount,
  expires_at,
  max_activations,
}: NewPromoCode) => {
  const [promoCode] = await db
    .insert(promoCodesTable)
    .values({
      code,
      discount,
      expires_at,
      max_activations,
    })
    .returning();

  return promoCode;
};

export const getAllPromoCodes = async (): Promise<PromoCode[]> => {
  const allPromoCodes = await db
    .select()
    .from(promoCodesTable)
    .orderBy(desc(promoCodesTable.created_at));

  return allPromoCodes;
};

export const getPromoCodeByCode = async (
  code: PromoCode["code"],
): Promise<PromoCode> => {
  const [promoCode] = await db
    .select()
    .from(promoCodesTable)
    .where(eq(promoCodesTable.code, code));

  if (!promoCode) {
    throw new Error("Promo code not found");
  }

  return promoCode;
};

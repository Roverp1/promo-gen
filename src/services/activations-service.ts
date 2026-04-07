import { eq, sql } from "drizzle-orm";
import db from "../db/connection";
import { promoCodesTable } from "../db/schema";
import { activationsTable } from "../db/schema";

type PromoCode = typeof promoCodesTable.$inferSelect;
type Activation = typeof activationsTable.$inferSelect;

type ActivatePromoCode = {
  code: PromoCode["code"];
  email: Activation["email"];
};

export const activatePromoCode = async ({ email, code }: ActivatePromoCode) => {
  return await db.transaction(async (tx) => {
    const [promoCode] = await tx
      .select()
      .from(promoCodesTable)
      .where(eq(promoCodesTable.code, code))
      .for("update");

    if (!promoCode) throw new Error("Promo code not found");

    if (promoCode.expires_at < new Date()) {
      throw new Error("Promo code has expired");
    }

    if (
      promoCode.max_activations !== null &&
      promoCode.current_activations >= promoCode.max_activations
    ) {
      throw new Error("Activation limit reached");
    }

    try {
      const [activation] = await tx
        .insert(activationsTable)
        .values({
          promocode_id: promoCode.id,
          email,
        })
        .returning();

      if (!activation) {
        throw new Error("Failed to create activation");
      }

      await tx
        .update(promoCodesTable)
        .set({
          current_activations: sql`${promoCodesTable.current_activations} + 1`,
        })
        .where(eq(promoCodesTable.id, promoCode.id));

      return {
        activation,
        discount: promoCode.discount,
      };
    } catch (err) {
      // [ 'query', 'params', 'cause.code' ]
      if ((err as any).cause.code === "23505") {
        throw new Error("Email already used this promo code");
      } else {
        throw err;
      }
    }
  });
};

import { Router } from "express";
import { ZodError } from "zod";
import { createPromoCodeSchema } from "../validators/schemas";
import {
  createPromoCode,
  getAllPromoCodes,
} from "../services/promocodes-service";

const promoCodesRouter = Router();

promoCodesRouter.post("/", async (req, res, next) => {
  try {
    const promoCode = createPromoCodeSchema.parse(req.body);

    const createdPromoCode = await createPromoCode(promoCode);

    return res.status(201).json(createdPromoCode);
  } catch (err) {
    if (err instanceof ZodError) {
      return res
        .status(400)
        .json({ error: "Validation failed", details: err.issues });
    } else next(err);
  }
});

promoCodesRouter.get("/", async (_, res, next) => {
  try {
    const allPromoCodes = await getAllPromoCodes();

    return res.status(200).json(allPromoCodes);
  } catch (err) {
    next(err);
  }
});

export default promoCodesRouter;

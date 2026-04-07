import { Router } from "express";
import { ZodError } from "zod";

import { activatePromoCode } from "../services/activations-service";
import { activatePromoCodeSchema } from "../validators/schemas";

const activationsRouter = Router();

activationsRouter.post("/", async (req, res, next) => {
  try {
    const codeForActivation = activatePromoCodeSchema.parse(req.body);

    const activation = await activatePromoCode({
      code: codeForActivation.code,
      email: codeForActivation.email,
    });

    return res.status(200).json(activation);
  } catch (err) {
    if (err instanceof ZodError) {
      return res
        .status(400)
        .json({ error: "Validation failed", details: err.issues });
    } else {
      next(err);
    }
  }
});

export default activationsRouter;

import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";

import env from "./lib/env";
import activationRoutes from "./routes/activations-routes";
import promocodesRoutes from "./routes/promocodes-routes";

const app = express();

app.use(express.json());

app.use("/promocodes", promocodesRoutes);
app.use("/activations", activationRoutes);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Error:", err.message);

  let status = 500;

  if (err.message.includes("not found")) status = 404;
  else if (
    err.message.includes("expired") ||
    err.message.includes("limit reached") ||
    err.message.includes("already used")
  )
    status = 400;

  return res.status(status).json({ error: err.message });
});

app.listen(env.PORT, () => {
  console.log(`Server running using port ${env.PORT}`);
});

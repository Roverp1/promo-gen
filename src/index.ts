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

  return res.status(500).json({ error: err.message });
});

app.listen(env.PORT, () => {
  console.log(`Server running using port ${env.PORT}`);
});

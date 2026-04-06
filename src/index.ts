import express from "express";

import env from "./lib/env";

const app = express();

app.use(express.json());

app.use("/promocodes");
app.use("/activations");

app.listen(env.PORT, () => {
  console.log(`Server running using port ${env.PORT}`);
});

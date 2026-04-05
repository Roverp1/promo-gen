import pg from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

import env from "../lib/env";

const client = pg(env.DATABASE_URL);
const db = drizzle(client, { schema });

export default db;

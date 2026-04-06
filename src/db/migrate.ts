import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import pg from "postgres";

import env from "../lib/env";

const migrationClient = pg(env.DATABASE_URL, { max: 1 });
const db = drizzle(migrationClient);

(async () => {
  try {
    await migrate(db, { migrationsFolder: "./drizzle/migrations" });
    await migrationClient.end();

    console.log("Successfully migrated");
  } catch (err) {
    console.error("Failed to run migration:", err as Error);
  }
})();

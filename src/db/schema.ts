import {
  pgTable,
  serial,
  varchar,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";

export const promocodesTable = pgTable("promocodes", {
  id: serial().primaryKey(),
  code: varchar({ length: 50 }).notNull().unique(),
  discount: integer().notNull(),
  max_activations: integer(),
  current_activations: integer().notNull().default(0),
  expires_at: timestamp().notNull(),
  created_at: timestamp().notNull().defaultNow(),
});

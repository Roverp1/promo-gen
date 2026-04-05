import {
  pgTable,
  serial,
  varchar,
  integer,
  timestamp,
  unique,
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

export const activationsTable = pgTable(
  "activations",
  {
    id: serial().primaryKey(),
    promocode_id: integer().references(() => promocodesTable.id),
    email: varchar({ length: 255 }).notNull(),
    activated_at: timestamp().notNull().defaultNow(),
  },
  (t) => [unique().on(t.promocode_id, t.email)],
);

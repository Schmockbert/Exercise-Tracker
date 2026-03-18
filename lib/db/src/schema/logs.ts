import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { exercisesTable } from "./exercises";

export const logsTable = pgTable("exercise_logs", {
  id: serial("id").primaryKey(),
  exerciseId: integer("exercise_id")
    .notNull()
    .references(() => exercisesTable.id, { onDelete: "cascade" }),
  count: integer("count"),
  durationSeconds: integer("duration_seconds"),
  note: text("note"),
  loggedAt: timestamp("logged_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertLogSchema = createInsertSchema(logsTable)
  .omit({ id: true })
  .extend({
    count: z.number().int().min(0).nullable().optional(),
    durationSeconds: z.number().int().min(0).nullable().optional(),
    note: z.string().nullable().optional(),
    loggedAt: z.coerce.date().optional(),
  });

export type InsertLog = z.infer<typeof insertLogSchema>;
export type Log = typeof logsTable.$inferSelect;

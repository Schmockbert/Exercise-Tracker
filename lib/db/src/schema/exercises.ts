import { pgTable, serial, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const metricTypeEnum = pgEnum("metric_type", [
  "count",
  "duration",
  "interval_duration",
]);

export const exercisesTable = pgTable("exercises", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  metricType: metricTypeEnum("metric_type").notNull().default("count"),
  unit: text("unit"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertExerciseSchema = createInsertSchema(exercisesTable)
  .omit({ id: true, createdAt: true })
  .extend({
    name: z.string().min(1).max(100),
    metricType: z.enum(["count", "duration", "interval_duration"]),
  });

export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type Exercise = typeof exercisesTable.$inferSelect;

import { Router, type IRouter } from "express";
import { db, exercisesTable, insertExerciseSchema, logsTable } from "@workspace/db";
import { eq, sql, desc } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

router.get("/", async (_req, res) => {
  const exercises = await db
    .select()
    .from(exercisesTable)
    .orderBy(exercisesTable.name);
  res.json(exercises);
});

router.post("/", async (req, res) => {
  const parsed = insertExerciseSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ error: parsed.error.message });
    return;
  }
  const [exercise] = await db
    .insert(exercisesTable)
    .values(parsed.data)
    .returning();
  res.status(201).json(exercise);
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const [exercise] = await db
    .select()
    .from(exercisesTable)
    .where(eq(exercisesTable.id, id));
  if (!exercise) {
    res.status(404).json({ error: "Exercise not found" });
    return;
  }
  res.json(exercise);
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  await db.delete(exercisesTable).where(eq(exercisesTable.id, id));
  res.status(204).send();
});

router.get("/:id/logs", async (req, res) => {
  const exerciseId = Number(req.params.id);
  if (isNaN(exerciseId)) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const logs = await db
    .select()
    .from(logsTable)
    .where(eq(logsTable.exerciseId, exerciseId))
    .orderBy(desc(logsTable.loggedAt))
    .limit(100);
  res.json(logs);
});

const createLogSchema = z.object({
  count: z.number().int().min(0).nullable().optional(),
  durationSeconds: z.number().int().min(0).nullable().optional(),
  note: z.string().nullable().optional(),
  loggedAt: z.coerce.date().optional(),
});

router.post("/:id/logs", async (req, res) => {
  const exerciseId = Number(req.params.id);
  if (isNaN(exerciseId)) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const [exercise] = await db
    .select()
    .from(exercisesTable)
    .where(eq(exercisesTable.id, exerciseId));
  if (!exercise) {
    res.status(404).json({ error: "Exercise not found" });
    return;
  }

  const parsed = createLogSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(422).json({ error: parsed.error.message });
    return;
  }

  const { count, durationSeconds, note, loggedAt } = parsed.data;
  const [log] = await db
    .insert(logsTable)
    .values({
      exerciseId,
      count: count ?? null,
      durationSeconds: durationSeconds ?? null,
      note: note ?? null,
      loggedAt: loggedAt ?? new Date(),
    })
    .returning();
  res.status(201).json(log);
});

router.get("/:id/daily-stats", async (req, res) => {
  const exerciseId = Number(req.params.id);
  if (isNaN(exerciseId)) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const rows = await db
    .select({
      date: sql<string>`DATE(${logsTable.loggedAt} AT TIME ZONE 'UTC')::text`,
      totalCount: sql<number | null>`SUM(${logsTable.count})::int`,
      totalDurationSeconds: sql<number | null>`SUM(${logsTable.durationSeconds})::int`,
      entryCount: sql<number>`COUNT(*)::int`,
    })
    .from(logsTable)
    .where(eq(logsTable.exerciseId, exerciseId))
    .groupBy(sql`DATE(${logsTable.loggedAt} AT TIME ZONE 'UTC')`)
    .orderBy(sql`DATE(${logsTable.loggedAt} AT TIME ZONE 'UTC')`);

  res.json(rows);
});

export default router;

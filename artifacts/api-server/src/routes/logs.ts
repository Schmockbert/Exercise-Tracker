import { Router, type IRouter } from "express";
import { db, logsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.delete("/:logId", async (req, res) => {
  const logId = Number(req.params.logId);
  if (isNaN(logId)) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  await db.delete(logsTable).where(eq(logsTable.id, logId));
  res.status(204).send();
});

export default router;

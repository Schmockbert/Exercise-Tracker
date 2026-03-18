import { Router, type IRouter } from "express";
import healthRouter from "./health";
import exercisesRouter from "./exercises";
import logsRouter from "./logs";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/exercises", exercisesRouter);
router.use("/logs", logsRouter);

export default router;

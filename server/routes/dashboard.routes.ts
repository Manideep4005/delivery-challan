import { Router } from "express";
import { dashboardSummaryController } from "../controllers/dashboard.controller";

const router = Router();

router.get("/summary", dashboardSummaryController);

export default router;

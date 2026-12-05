import { Router } from "express";
import { dashboardSummaryController } from "../controllers/dashboard.controller.js";

const router = Router();

router.get("/summary", dashboardSummaryController);

export default router;

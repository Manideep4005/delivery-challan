import { Router } from "express";

import {
  getCompanySettings,
  updateCompanySettings,
} from "../controllers/company.controller.js";

const router = Router();

router.get("/", getCompanySettings);
router.put("/", updateCompanySettings);

export default router;

import { Router } from "express";
import * as controller from "../controllers/challan.controller.js";

const router = Router();

router.get("/", controller.list);
router.post("/", controller.create);

router.post("/:id/duplicate", controller.duplicate);
router.get("/:id", controller.getById);
router.put("/:id", controller.update);
router.delete("/:id", controller.remove);

export default router;

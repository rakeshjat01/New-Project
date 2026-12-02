import { Router } from "express";
import { planController } from "../../controllers/index.js";

const router = Router();

router.get("/", planController.getPublicPlans);
router.get("/:id", planController.getPublicPlanById);

export default router;
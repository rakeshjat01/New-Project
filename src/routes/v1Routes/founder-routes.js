import { Router } from "express";
import { FounderController } from "../../controllers/index.js";

const router = Router();

router.get("/", FounderController.getPublicFounders);
router.get("/:id", FounderController.getPublicFounderById);

export default router;
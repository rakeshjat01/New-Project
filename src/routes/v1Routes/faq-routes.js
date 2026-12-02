import { Router } from "express";
import { faqController } from "../../controllers/index.js";

const router = Router();

router.get("/", faqController.getPublicFaqs);

export default router;
import { Router } from "express";
import { categoryController } from "../../controllers/index.js";

const router = Router();

router.get("/", categoryController.getPublicCategories);
router.get("/:id", categoryController.getPublicCategoryById);

export default router;
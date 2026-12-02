import { Router } from "express";
import { galleryController } from "../../controllers/index.js";

const router = Router();

router.get("/", galleryController.getPublicGalleryItems);
router.get("/:id", galleryController.getPublicGalleryItemById);

export default router;
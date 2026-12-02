import { Router } from "express";
import { bannerController } from "../../controllers/index.js";

const router = Router();

router.get("/", bannerController.getPublicBanners);

export default router;
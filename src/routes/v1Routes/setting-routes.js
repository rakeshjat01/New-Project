import { Router } from "express";
import { settingController } from "../../controllers/index.js";

const router = Router();

router.get("/", settingController.getPublicSetting);

export default router;
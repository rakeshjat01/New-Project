import { Router } from "express";
import adminRoutes from "./admin-routes.js";
import userRoutes from "./user-routes.js";

const router = Router();

router.use("/admin", adminRoutes);
router.use("/users", userRoutes);

export default router;
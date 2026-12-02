import { Router } from "express";
import adminRoutes from "./admin-routes.js";
import userRoutes from "./user-routes.js";
import blogRoutes from "./blog-routes.js";
import leadRoutes from "./lead-routes.js";
import founderRoutes from "./founder-routes.js";
import faqRoutes from "./faq-routes.js";
import settingRoutes from "./setting-routes.js";
import bannerRoutes from "./banner-routes.js";
import planRoutes from "./plan-routes.js";
import subscriptionRoutes from "./subscription-routes.js";
import galleryRoutes from "./gallery-routes.js";
import categoryRoutes from "./category-routes.js";

const router = Router();

router.use("/admin", adminRoutes);
router.use("/users", userRoutes);
router.use("/blogs", blogRoutes);
router.use("/leads", leadRoutes);
router.use("/founders", founderRoutes);
router.use("/faqs", faqRoutes);
router.use("/settings", settingRoutes);
router.use("/banners", bannerRoutes);
router.use("/plans", planRoutes);
router.use("/subscriptions", subscriptionRoutes);
router.use("/gallery", galleryRoutes);
router.use("/categories", categoryRoutes);

export default router;
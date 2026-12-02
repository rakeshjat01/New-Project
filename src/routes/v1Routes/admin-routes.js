import { Router } from "express";
import {
  AdminController,
  BlogController,
  FounderController,
  faqController,
  settingController,
  bannerController,
  planController,
  subscriptionController,
  galleryController,
  categoryController
} from "../../controllers/index.js";
import {
  verifyJwt,
  isAdmin,
  uploadSingleImage,
} from "../../middlewares/index.js";

const router = Router();

router.post('/login', AdminController.login);
router.get('/users', verifyJwt, isAdmin, AdminController.getAllUsers);
router.get('/leads', verifyJwt, isAdmin, AdminController.getAllLeads);
router.patch(
  '/leads/:id/status',
  verifyJwt,
  isAdmin,
  AdminController.updateLeadStatus
);

router.post('/blogs', verifyJwt, isAdmin, BlogController.createBlog);
router.get('/blogs', verifyJwt, isAdmin, BlogController.getAllBlogs);
router.get('/blogs/:id', verifyJwt, isAdmin, BlogController.getBlogById);
router.patch('/blogs/:id', verifyJwt, isAdmin, BlogController.updateBlog);
router.delete('/blogs/:id', verifyJwt, isAdmin, BlogController.deleteBlog);

router.get("/founders", verifyJwt, isAdmin, FounderController.getAdminFounders);
router.get("/founders/:id", verifyJwt, isAdmin, FounderController.getAdminFounderById);
router.post(
  "/founders",
  verifyJwt,
  isAdmin,
  uploadSingleImage,
  FounderController.createFounder
);
router.patch(
  "/founders/:id",
  verifyJwt,
  isAdmin,
  uploadSingleImage,
  FounderController.updateFounder
);
router.put(
  "/founders/:id",
  verifyJwt,
  isAdmin,
  uploadSingleImage,
  FounderController.updateFounder
);
router.delete("/founders/:id", verifyJwt, isAdmin, FounderController.deleteFounder);

router.get("/faqs", verifyJwt, isAdmin, faqController.getAdminFaqs);
router.get("/faqs/:id", verifyJwt, isAdmin, faqController.getAdminFaqById);
router.post("/faqs", verifyJwt, isAdmin, faqController.createFaq);
router.patch("/faqs/:id", verifyJwt, isAdmin, faqController.updateFaq);
router.put("/faqs/:id", verifyJwt, isAdmin, faqController.updateFaq);
router.delete("/faqs/:id", verifyJwt, isAdmin, faqController.deleteFaq);

router.get("/settings", verifyJwt, isAdmin, settingController.getAdminSetting);
router.post("/settings", verifyJwt, isAdmin, settingController.createSetting);
router.patch("/settings", verifyJwt, isAdmin, settingController.updateSetting);
router.put("/settings", verifyJwt, isAdmin, settingController.updateSetting);
router.delete("/settings", verifyJwt, isAdmin, settingController.deleteSetting);

router.get("/banners", verifyJwt, isAdmin, bannerController.getAdminBanners);
router.get("/banners/:id", verifyJwt, isAdmin, bannerController.getAdminBannerById);
router.post("/banners", verifyJwt, isAdmin, bannerController.createBanner);
router.patch("/banners/:id", verifyJwt, isAdmin, bannerController.updateBanner);
router.put("/banners/:id", verifyJwt, isAdmin, bannerController.updateBanner);
router.delete("/banners/:id", verifyJwt, isAdmin, bannerController.deleteBanner);



router.get("/plans", verifyJwt, isAdmin, planController.getAdminPlans);
router.get("/plans/:id", verifyJwt, isAdmin, planController.getAdminPlanById);
router.post("/plans", verifyJwt, isAdmin, planController.createPlan);
router.patch("/plans/:id", verifyJwt, isAdmin, planController.updatePlan);
router.put("/plans/:id", verifyJwt, isAdmin, planController.updatePlan);
router.delete("/plans/:id", verifyJwt, isAdmin, planController.deletePlan);

router.get(
  "/subscriptions",
  verifyJwt,
  isAdmin,
  subscriptionController.getAdminSubscriptions
);
router.patch(
  "/subscriptions/:id/status",
  verifyJwt,
  isAdmin,
  subscriptionController.updateAdminSubscriptionStatus
);
router.delete(
  "/subscriptions/:id",
  verifyJwt,
  isAdmin,
  subscriptionController.deleteAdminSubscription
);

router.post(
  "/subscriptions",
  verifyJwt,
  isAdmin,
  subscriptionController.createAdminSubscription
);

router.get(
  "/gallery",
  verifyJwt,
  isAdmin,
  galleryController.getAdminGalleryItems
);
router.get(
  "/gallery/:id",
  verifyJwt,
  isAdmin,
  galleryController.getAdminGalleryItemById
);
 router.post(
  "/gallery",
  verifyJwt,
  isAdmin,
  uploadSingleImage,
  galleryController.createGalleryItem
);
router.patch(
  "/gallery/:id",
  verifyJwt,
  isAdmin,
  uploadSingleImage,
  galleryController.updateGalleryItem
);
router.delete(
  "/gallery/:id",
  verifyJwt,
  isAdmin,
  galleryController.deleteGalleryItem
);


router.get(
  "/categories",
  verifyJwt,
  isAdmin,
  categoryController.getAdminCategories
);
router.get(
  "/categories/:id",
  verifyJwt,
  isAdmin,
  categoryController.getAdminCategoryById
);
router.post(
  "/categories",
  verifyJwt,
  isAdmin,
  categoryController.createCategory
);
router.patch(
  "/categories/:id",
  verifyJwt,
  isAdmin,
  categoryController.updateCategory
);
router.delete(
  "/categories/:id",
  verifyJwt,
  isAdmin,
  categoryController.deleteCategory
);

export default router;
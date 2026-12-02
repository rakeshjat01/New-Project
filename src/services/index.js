import { userService } from "./user-service.js";
import { blogService } from "./blog-service.js";
import * as AdminService from "./admin-service.js";
import { leadService } from "./lead-service.js";
import { founderService } from "./founder-service.js";
import { faqService } from "./faq-service.js";
import { settingService } from "./setting-service.js";
import { bannerService } from "./banner-service.js";
import * as EmailService from "./email-service.js";
import { planService } from "./plan-service.js";
import { subscriptionService } from "./subscription-service.js";
import { galleryService } from "./gallery-service.js";
import { categoryService } from "./category-service.js";

const BlogService = blogService;

export {
  userService,
  blogService,
  BlogService,
  AdminService,
  leadService,
  founderService,
  faqService,
  settingService,
  bannerService,
  EmailService,
  planService,
  subscriptionService,
  galleryService,
  categoryService
};
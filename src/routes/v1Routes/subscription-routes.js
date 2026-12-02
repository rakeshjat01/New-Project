import { Router } from "express";
import { subscriptionController } from "../../controllers/index.js";
import { verifyJwt } from "../../middlewares/index.js";

const router = Router();
 

router.get("/me", verifyJwt, subscriptionController.getUserSubscriptions);
 

export default router;
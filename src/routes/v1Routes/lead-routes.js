import { Router } from "express";
import { leadController } from "../../controllers/index.js";
import { verifyJwt, isAdmin } from "../../middlewares/index.js";

const router = Router();
 
router.post("/", leadController.createLead);

 
router.get("/", verifyJwt, isAdmin, leadController.getAllLeads);
router.get("/:id", verifyJwt, isAdmin, leadController.getLeadById);
router.patch("/:id/status", verifyJwt, isAdmin, leadController.updateStatus);

export default router;
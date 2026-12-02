import { Router } from "express";
import { supportController } from "../../controllers/index.js";
import { verifyJwt } from "../../middlewares/index.js";

const router = Router();

router.post("/", verifyJwt, supportController.createTicket);
router.get("/", verifyJwt, supportController.getMyTickets);
router.get("/:id", verifyJwt, supportController.getTicketById);
router.post("/:id/messages", verifyJwt, supportController.sendMessage);
router.patch("/:id/status", verifyJwt, supportController.updateStatus);

export default router;
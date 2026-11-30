import { Router } from "express";
import { userController } from "../../controllers/index.js";
import { verifyJwt } from "../../middlewares/index.js";

const router = Router();

router.post("/register", userController.register);
router.post("/login", userController.login);
router.put("/:id", verifyJwt, userController.editUser);

export default router;
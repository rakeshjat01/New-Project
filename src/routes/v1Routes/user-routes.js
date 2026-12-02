import { Router } from "express";
import { userController } from "../../controllers/index.js";
import { verifyJwt, uploadSingleImage } from "../../middlewares/index.js";

const router = Router();

router.post("/request-otp", userController.requestRegisterOtp);
router.post("/register", userController.register);
router.post("/login", userController.login);

router.get("/me", verifyJwt, userController.getMe);
router.patch("/me", verifyJwt, userController.editUser);
router.patch(
  "/me/avatar",
  verifyJwt,
  uploadSingleImage,
  userController.editAvatar
);

router.put("/:id", verifyJwt, userController.editUser);
router.patch(
  "/:id/avatar",
  verifyJwt,
  uploadSingleImage,
  userController.editAvatar
);

router.post(
  "/request-password-otp",
  verifyJwt,
  userController.requestPasswordUpdateOtp
);
router.patch(
  "/me/password",
  verifyJwt,
  userController.updatePasswordWithOtp
);

export default router;
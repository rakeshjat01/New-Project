import { userService } from "../services/index.js";

export const userController = {
  async requestRegisterOtp(req, res) {
    try {
      const result = await userService.requestRegisterOtp(req.body);
      return res.status(200).json({
        success: true,
        message: "OTP sent successfully to your email",
        data: result,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async register(req, res) {
    try {
      const result = await userService.register(req.body);
      return res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: result,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async login(req, res) {
    try {
      const result = await userService.login(req.body);
      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async getMe(req, res) {
    try {
      const authUserId = req.user?.userId ?? req.user?.id;
      if (!authUserId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const user = await userService.getMe(authUserId);
      return res.status(200).json({
        success: true,
        message: "User details fetched successfully",
        data: user,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async requestPasswordUpdateOtp(req, res) {
    try {
      const authUserId = req.user?.userId ?? req.user?.id;
      if (!authUserId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const result = await userService.requestPasswordUpdateOtp(authUserId);
      return res.status(200).json({
        success: true,
        message: "Password update OTP sent to your email",
        data: result,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async updatePasswordWithOtp(req, res) {
    try {
      const authUserId = req.user?.userId ?? req.user?.id;
      if (!authUserId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const updatedUser = await userService.updatePasswordWithOtp(
        authUserId,
        req.body
      );
      return res.status(200).json({
        success: true,
        message: "Password updated successfully",
        data: updatedUser,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async editUser(req, res) {
    try {
      const authUserId = req.user?.userId ?? req.user?.id;
      if (!authUserId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const targetId =
        req.params.id !== undefined ? Number(req.params.id) : authUserId;

      if (authUserId !== targetId) {
        return res.status(403).json({
          success: false,
          message: "You can only update your own profile",
        });
      }

      const updatedUser = await userService.editUser(targetId, req.body);
      return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: updatedUser,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },

  async editAvatar(req, res) {
    try {
      const authUserId = req.user?.userId ?? req.user?.id;
      if (!authUserId) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const targetId =
        req.params.id !== undefined ? Number(req.params.id) : authUserId;

      if (authUserId !== targetId) {
        return res.status(403).json({
          success: false,
          message: "You can only update your own profile picture",
        });
      }

      const updatedUser = await userService.updateAvatar(targetId, req.file);
      return res.status(200).json({
        success: true,
        message: "Profile picture updated successfully",
        data: updatedUser,
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal server error",
      });
    }
  },
};
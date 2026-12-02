import { prisma } from "../config/prisma.js";

export const isAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const rawId = req.user.adminId ?? req.user.id ?? req.user.userId;
    const numericId = Number(rawId);

    let adminRecord = null;

    if (Number.isInteger(numericId) && numericId > 0) {
      adminRecord = await prisma.admin.findUnique({
        where: { id: numericId },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
        },
      });
    } else if (req.user.email) {
      adminRecord = await prisma.admin.findUnique({
        where: { email: String(req.user.email).trim().toLowerCase() },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
        },
      });
    }

    if (!adminRecord || adminRecord.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin account not found or inactive",
      });
    }

    if (adminRecord.role && String(adminRecord.role).toUpperCase() !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin privileges required",
      });
    }

    req.admin = adminRecord;
    return next();
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to verify admin privileges",
    });
  }
};

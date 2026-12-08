import crypto from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import { userRepository } from "../repositories/index.js";
import { uploadService } from "./upload-service.js";
// import { enqueueEmail } from "../queues/index.js";

const SALT_ROUNDS = 10;
const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;
const REGISTER_OTP_PURPOSE = "REGISTER";
const PASSWORD_OTP_PURPOSE = "UPDATE_PASSWORD";

function generateSixDigitOtp() {
  return crypto.randomInt(100000, 999999).toString();
}

export const userService = {
  async requestRegisterOtp({ email, name } = {}) {
    if (!email) {
      const err = new Error("Email is required");
      err.statusCode = 400;
      throw err;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      const err = new Error("Please provide a valid email address");
      err.statusCode = 400;
      throw err;
    }

    const existingUser = await userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      const err = new Error("User with this email already exists");
      err.statusCode = 409;
      throw err;
    }

    const otp = generateSixDigitOtp();
    const otpHash = await bcrypt.hash(otp, SALT_ROUNDS);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    const cleanName = name ? String(name).trim() : null;

    await prisma.otpVerification.upsert({
      where: {
        email_purpose: {
          email: normalizedEmail,
          purpose: REGISTER_OTP_PURPOSE,
        },
      },
      update: {
        otpHash,
        name: cleanName,
        expiresAt,
        attempts: 0,
      },
      create: {
        email: normalizedEmail,
        purpose: REGISTER_OTP_PURPOSE,
        otpHash,
        name: cleanName,
        expiresAt,
        attempts: 0,
      },
    });

    await enqueueEmail({
      type: "REGISTER_OTP",
      to: normalizedEmail,
      otp,
      name: cleanName,
    });

    return {
      email: normalizedEmail,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
    };
  },

  async register({ email, password, name, otp } = {}) {
    if (!email || !password || !otp) {
      const err = new Error("Email, password, and OTP are required");
      err.statusCode = 400;
      throw err;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const cleanOtp = String(otp).trim();

    if (!cleanOtp) {
      const err = new Error("OTP is required");
      err.statusCode = 400;
      throw err;
    }

    const existingUser = await userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      const err = new Error("User with this email already exists");
      err.statusCode = 409;
      throw err;
    }

    const otpRecord = await prisma.otpVerification.findUnique({
      where: {
        email_purpose: {
          email: normalizedEmail,
          purpose: REGISTER_OTP_PURPOSE,
        },
      },
    });

    if (!otpRecord) {
      const err = new Error("OTP not found. Please request a new OTP");
      err.statusCode = 400;
      throw err;
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
      await prisma.otpVerification.delete({
        where: {
          email_purpose: {
            email: normalizedEmail,
            purpose: REGISTER_OTP_PURPOSE,
          },
        },
      });
      const err = new Error("OTP has expired. Please request a new OTP");
      err.statusCode = 400;
      throw err;
    }

    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      await prisma.otpVerification.delete({
        where: {
          email_purpose: {
            email: normalizedEmail,
            purpose: REGISTER_OTP_PURPOSE,
          },
        },
      });
      const err = new Error("Too many invalid OTP attempts. Request a new OTP");
      err.statusCode = 429;
      throw err;
    }

    const isOtpValid = await bcrypt.compare(cleanOtp, otpRecord.otpHash);
    if (!isOtpValid) {
      await prisma.otpVerification.update({
        where: {
          email_purpose: {
            email: normalizedEmail,
            purpose: REGISTER_OTP_PURPOSE,
          },
        },
        data: {
          attempts: { increment: 1 },
        },
      });
      const err = new Error("Invalid OTP");
      err.statusCode = 400;
      throw err;
    }

    const hashedPassword = await bcrypt.hash(String(password), SALT_ROUNDS);
    const finalName =
      name !== undefined ? (name ? String(name).trim() : null) : otpRecord.name;

    const user = await userRepository.createUser({
      email: normalizedEmail,
      password: hashedPassword,
      name: finalName,
    });

    await prisma.otpVerification.delete({
      where: {
        email_purpose: {
          email: normalizedEmail,
          purpose: REGISTER_OTP_PURPOSE,
        },
      },
    });

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
    );

    return { user, token };
  },

  async login({ email, password }) {
    if (!email || !password) {
      const err = new Error("Email and password are required");
      err.statusCode = 400;
      throw err;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await userRepository.findByEmail(normalizedEmail);
    if (!user) {
      const err = new Error("Invalid email or password");
      err.statusCode = 401;
      throw err;
    }

    if (user.isActive === false) {
      const err = new Error("User account is inactive");
      err.statusCode = 403;
      throw err;
    }

    const isPasswordValid = await bcrypt.compare(
      String(password),
      user.password,
    );
    if (!isPasswordValid) {
      const err = new Error("Invalid email or password");
      err.statusCode = 401;
      throw err;
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
      token,
    };
  },

  async getMe(id) {
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
      const err = new Error("Invalid user id");
      err.statusCode = 400;
      throw err;
    }

    const user = await userRepository.findById(userId);
    if (!user) {
      const err = new Error("User not found");
      err.statusCode = 404;
      throw err;
    }

    return user;
  },

  async requestPasswordUpdateOtp(id) {
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
      const err = new Error("Invalid user id");
      err.statusCode = 400;
      throw err;
    }

    const currentUser = await userRepository.findInternalById(userId);
    if (!currentUser) {
      const err = new Error("User not found");
      err.statusCode = 404;
      throw err;
    }

    const normalizedEmail = String(currentUser.email).trim().toLowerCase();
    const otp = generateSixDigitOtp();
    const otpHash = await bcrypt.hash(otp, SALT_ROUNDS);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.otpVerification.upsert({
      where: {
        email_purpose: {
          email: normalizedEmail,
          purpose: PASSWORD_OTP_PURPOSE,
        },
      },
      update: {
        otpHash,
        name: currentUser.name || null,
        expiresAt,
        attempts: 0,
      },
      create: {
        email: normalizedEmail,
        purpose: PASSWORD_OTP_PURPOSE,
        otpHash,
        name: currentUser.name || null,
        expiresAt,
        attempts: 0,
      },
    });

    await enqueueEmail({
      type: "PASSWORD_UPDATE_OTP",
      to: normalizedEmail,
      otp,
      name: currentUser.name,
    });

    return {
      email: normalizedEmail,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
    };
  },

  async updatePasswordWithOtp(
    id,
    { otp, newPassword, password, currentPassword } = {},
  ) {
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
      const err = new Error("Invalid user id");
      err.statusCode = 400;
      throw err;
    }

    const cleanOtp = otp !== undefined ? String(otp).trim() : "";
    const nextPassword = newPassword !== undefined ? newPassword : password;

    if (!cleanOtp || !nextPassword) {
      const err = new Error("OTP and new password are required");
      err.statusCode = 400;
      throw err;
    }

    if (!String(nextPassword).trim()) {
      const err = new Error("Password cannot be empty");
      err.statusCode = 400;
      throw err;
    }

    const currentUser = await userRepository.findInternalById(userId);
    if (!currentUser) {
      const err = new Error("User not found");
      err.statusCode = 404;
      throw err;
    }

    if (currentPassword !== undefined) {
      const isCurrentValid = await bcrypt.compare(
        String(currentPassword),
        currentUser.password,
      );
      if (!isCurrentValid) {
        const err = new Error("Current password is incorrect");
        err.statusCode = 401;
        throw err;
      }
    }

    const normalizedEmail = String(currentUser.email).trim().toLowerCase();

    const otpRecord = await prisma.otpVerification.findUnique({
      where: {
        email_purpose: {
          email: normalizedEmail,
          purpose: PASSWORD_OTP_PURPOSE,
        },
      },
    });

    if (!otpRecord) {
      const err = new Error("OTP not found. Please request a new OTP");
      err.statusCode = 400;
      throw err;
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
      await prisma.otpVerification.delete({
        where: {
          email_purpose: {
            email: normalizedEmail,
            purpose: PASSWORD_OTP_PURPOSE,
          },
        },
      });
      const err = new Error("OTP has expired. Please request a new OTP");
      err.statusCode = 400;
      throw err;
    }

    if (otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
      await prisma.otpVerification.delete({
        where: {
          email_purpose: {
            email: normalizedEmail,
            purpose: PASSWORD_OTP_PURPOSE,
          },
        },
      });
      const err = new Error("Too many invalid OTP attempts. Request a new OTP");
      err.statusCode = 429;
      throw err;
    }

    const isOtpValid = await bcrypt.compare(cleanOtp, otpRecord.otpHash);
    if (!isOtpValid) {
      await prisma.otpVerification.update({
        where: {
          email_purpose: {
            email: normalizedEmail,
            purpose: PASSWORD_OTP_PURPOSE,
          },
        },
        data: {
          attempts: { increment: 1 },
        },
      });
      const err = new Error("Invalid OTP");
      err.statusCode = 400;
      throw err;
    }

    const hashedPassword = await bcrypt.hash(String(nextPassword), SALT_ROUNDS);
    const updatedUser = await userRepository.updateUser(userId, {
      password: hashedPassword,
    });

    await prisma.otpVerification.delete({
      where: {
        email_purpose: {
          email: normalizedEmail,
          purpose: PASSWORD_OTP_PURPOSE,
        },
      },
    });

    return updatedUser;
  },

  async editUser(id, { name, email, password } = {}) {
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
      const err = new Error("Invalid user id");
      err.statusCode = 400;
      throw err;
    }

    const currentUser = await userRepository.findInternalById(userId);
    if (!currentUser) {
      const err = new Error("User not found");
      err.statusCode = 404;
      throw err;
    }

    const updateData = {};

    if (name !== undefined) {
      updateData.name = name ? String(name).trim() : null;
    }

    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();
      if (!normalizedEmail) {
        const err = new Error("Email cannot be empty");
        err.statusCode = 400;
        throw err;
      }

      if (normalizedEmail !== currentUser.email) {
        const emailOwner = await userRepository.findByEmail(normalizedEmail);
        if (emailOwner && emailOwner.id !== userId) {
          const err = new Error("Email is already in use");
          err.statusCode = 409;
          throw err;
        }
      }

      updateData.email = normalizedEmail;
    }

    if (password !== undefined) {
      if (!String(password).trim()) {
        const err = new Error("Password cannot be empty");
        err.statusCode = 400;
        throw err;
      }
      updateData.password = await bcrypt.hash(String(password), SALT_ROUNDS);
    }

    if (Object.keys(updateData).length === 0) {
      const err = new Error("No valid fields provided to update");
      err.statusCode = 400;
      throw err;
    }

    return userRepository.updateUser(userId, updateData);
  },

  async updateAvatar(id, file) {
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
      const err = new Error("Invalid user id");
      err.statusCode = 400;
      throw err;
    }

    if (!file) {
      const err = new Error(
        "Profile picture file is required (field name: avatar)",
      );
      err.statusCode = 400;
      throw err;
    }

    const currentUser = await userRepository.findInternalById(userId);
    if (!currentUser) {
      const err = new Error("User not found");
      err.statusCode = 404;
      throw err;
    }

    const uploaded = await uploadService.uploadImageBuffer(
      file.buffer,
      "project2/avatars",
    );

    const updatedUser = await userRepository.updateUser(userId, {
      avatarUrl: uploaded.url,
      avatarPublicId: uploaded.publicId,
    });

    if (currentUser.avatarPublicId) {
      await uploadService.deleteImage(currentUser.avatarPublicId);
    }

    return updatedUser;
  },
};

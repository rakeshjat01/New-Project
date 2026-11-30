import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { userRepository } from "../repositories/index.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_key";
const SALT_ROUNDS = 10;

export const userService = {
  async register({ name, email, password }) {
    if (!email || !password) {
      const err = new Error("Email and password are required");
      err.statusCode = 400;
      throw err;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      const err = new Error("Email is already registered");
      err.statusCode = 409;
      throw err;
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const createdUser = await userRepository.createUser({
      name: name?.trim() || null,
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { userId: createdUser.id },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return { user: createdUser, token };
  },

  async login({ email, password }) {
    if (!email || !password) {
      const err = new Error("Email and password are required");
      err.statusCode = 400;
      throw err;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await userRepository.findByEmail(normalizedEmail);

    if (!user) {
      const err = new Error("Invalid email or password");
      err.statusCode = 401;
      throw err;
    }

    if (!user.isActive) {
      const err = new Error("User account is inactive");
      err.statusCode = 403;
      throw err;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const err = new Error("Invalid email or password");
      err.statusCode = 401;
      throw err;
    }

    const token = jwt.sign(
      { userId: user.id },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: _, ...safeUser } = user;
    return { user: safeUser, token };
  },

  async editUser(id, { name, email, password }) {
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId <= 0) {
      const err = new Error("Invalid user id");
      err.statusCode = 400;
      throw err;
    }

    const currentUser = await userRepository.findById(userId);
    if (!currentUser) {
      const err = new Error("User not found");
      err.statusCode = 404;
      throw err;
    }

    const updateData = {};

    if (name !== undefined) {
      updateData.name = name ? name.trim() : null;
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== currentUser.email) {
        const emailOwner = await userRepository.findByEmail(normalizedEmail);
        if (emailOwner && emailOwner.id !== userId) {
          const err = new Error("Email is already in use by another user");
          err.statusCode = 409;
          throw err;
        }
        updateData.email = normalizedEmail;
      }
    }

    if (password) {
      updateData.password = await bcrypt.hash(password, SALT_ROUNDS);
    }

    const updatedUser = await userRepository.updateUser(userId, updateData);
    return updatedUser;
  },
};
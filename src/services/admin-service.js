import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AdminRepository } from "../repositories/index.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_in_prod";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";

const VALID_LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "CONVERTED",
  "CLOSED",
];

function parsePagination({ page, limit }) {
  const parsedPage = Number.parseInt(page ?? "1", 10);
  const parsedLimit = Number.parseInt(limit ?? "10", 10);

  if (Number.isNaN(parsedPage) || parsedPage < 1) {
    const err = new Error("Page must be a positive integer");
    err.statusCode = 400;
    throw err;
  }

  if (Number.isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    const err = new Error("Limit must be an integer between 1 and 100");
    err.statusCode = 400;
    throw err;
  }

  return { page: parsedPage, limit: parsedLimit };
}

function parseDateRange({ startDate, endDate }) {
  let parsedStart;
  let parsedEnd;

  if (startDate) {
    parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
      const err = new Error("Invalid startDate format");
      err.statusCode = 400;
      throw err;
    }
    // Agar sirf YYYY-MM-DD diya ho toh din ki shuruat (00:00:00.000)
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(startDate).trim())) {
      parsedStart.setHours(0, 0, 0, 0);
    }
  }

  if (endDate) {
    parsedEnd = new Date(endDate);
    if (Number.isNaN(parsedEnd.getTime())) {
      const err = new Error("Invalid endDate format");
      err.statusCode = 400;
      throw err;
    }
    // Agar sirf YYYY-MM-DD diya ho toh din ka aakhir (23:59:59.999)
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(endDate).trim())) {
      parsedEnd.setHours(23, 59, 59, 999);
    }
  }

  if (parsedStart && parsedEnd && parsedStart > parsedEnd) {
    const err = new Error("startDate cannot be greater than endDate");
    err.statusCode = 400;
    throw err;
  }

  return { startDate: parsedStart, endDate: parsedEnd };
}

export async function login({ email, password }) {
  if (!email || !password) {
    const err = new Error("Email and password are required");
    err.statusCode = 400;
    throw err;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const admin = await AdminRepository.findByEmail(normalizedEmail);

  if (!admin) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }

  if (admin.isActive === false) {
    const err = new Error("Admin account is inactive");
    err.statusCode = 403;
    throw err;
  }

  const isPasswordValid = await bcrypt.compare(password, admin.password);
  if (!isPasswordValid) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }

  const token = jwt.sign(
    { id: admin.id, email: admin.email, role: admin.role || "ADMIN" },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    token,
    admin: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role || "ADMIN",
    },
  };
}

export async function getAllUsers({ search, startDate, endDate, page, limit } = {}) {
  const pagination = parsePagination({ page, limit });
  const dateRange = parseDateRange({ startDate, endDate });

  return AdminRepository.getAllUsers({
    search,
    ...dateRange,
    ...pagination,
  });
}

export async function getAllLeads({
  status,
  search,
  startDate,
  endDate,
  page,
  limit,
} = {}) {
  let normalizedStatus;

  if (status) {
    normalizedStatus = String(status).trim().toUpperCase();
    if (!VALID_LEAD_STATUSES.includes(normalizedStatus)) {
      const err = new Error(
        `Invalid status filter. Allowed values: ${VALID_LEAD_STATUSES.join(", ")}`
      );
      err.statusCode = 400;
      throw err;
    }
  }

  const pagination = parsePagination({ page, limit });
  const dateRange = parseDateRange({ startDate, endDate });

  return AdminRepository.getAllLeads({
    status: normalizedStatus,
    search,
    ...dateRange,
    ...pagination,
  });
}

export async function updateLeadStatus(id, { status } = {}) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error('Invalid lead id');
    err.statusCode = 400;
    throw err;
  }

  if (!status) {
    const err = new Error('Status is required');
    err.statusCode = 400;
    throw err;
  }

  const normalizedStatus = String(status).trim().toUpperCase();
  if (!VALID_LEAD_STATUSES.includes(normalizedStatus)) {
    const err = new Error(
      `Invalid status. Allowed values: ${VALID_LEAD_STATUSES.join(', ')}`
    );
    err.statusCode = 400;
    throw err;
  }

  try {
    return await AdminRepository.updateLeadStatus(numericId, normalizedStatus);
  } catch (err) {
    if (err.code === 'P2025') {
      const notFoundErr = new Error('Lead not found');
      notFoundErr.statusCode = 404;
      throw notFoundErr;
    }
    throw err;
  }
}
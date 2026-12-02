import { leadRepository } from "../repositories/index.js";
import { EmailService } from "./index.js";

const VALID_LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "CONVERTED",
  "CLOSED",
];

function isValidEmail(email) {
  if (!email || typeof email !== "string") return false;
  return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email.trim());
}

export async function createLead(payload = {}) {
  const name = payload.name ? String(payload.name).trim() : "";
  const email = payload.email ? String(payload.email).trim().toLowerCase() : "";
  const phone = payload.phone ? String(payload.phone).trim() : "";
  const company = payload.company ? String(payload.company).trim() : null;
  const source = payload.source ? String(payload.source).trim() : "website";
  const message = payload.message ? String(payload.message).trim() : null;

  if (!name || !email || !phone) {
    const err = new Error("Name, email, and phone are required");
    err.statusCode = 400;
    throw err;
  }

  if (!isValidEmail(email)) {
    const err = new Error("Please provide a valid email address");
    err.statusCode = 400;
    throw err;
  }

  const existingLead = await leadRepository.findExistingLead({ email, phone });
  if (existingLead) {
    const err = new Error("Already submitted");
    err.statusCode = 409;
    throw err;
  }

  const createdLead = await leadRepository.createLead({
    name,
    email,
    phone,
    company,
    source,
    message,
    status: "NEW",
  });

  try {
    await EmailService.sendLeadWelcomeEmail({ to: createdLead.email });
  } catch (mailErr) {
    console.error("Failed to send lead welcome email:", mailErr.message);
  }

  return createdLead;
}

export async function getAllLeads(filters = {}) {
  return leadRepository.findAllLeads(filters);
}

export async function getLeadById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error("Invalid lead id");
    err.statusCode = 400;
    throw err;
  }

  const lead = await leadRepository.findLeadById(numericId);

  if (!lead) {
    const err = new Error("Lead not found");
    err.statusCode = 404;
    throw err;
  }

  return lead;
}

export async function updateStatus(id, { status } = {}) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error("Invalid lead id");
    err.statusCode = 400;
    throw err;
  }

  if (!status) {
    const err = new Error("Status is required");
    err.statusCode = 400;
    throw err;
  }

  const normalizedStatus = String(status).trim().toUpperCase();
  if (!VALID_LEAD_STATUSES.includes(normalizedStatus)) {
    const err = new Error(
      `Invalid status. Allowed values: ${VALID_LEAD_STATUSES.join(", ")}`
    );
    err.statusCode = 400;
    throw err;
  }

  try {
    return await leadRepository.updateLeadStatus(numericId, normalizedStatus);
  } catch (err) {
    if (err.code === "P2025") {
      const notFoundErr = new Error("Lead not found");
      notFoundErr.statusCode = 404;
      throw notFoundErr;
    }
    throw err;
  }
}

export const leadService = {
  createLead,
  getAllLeads,
  getLeadById,
  updateStatus,
};
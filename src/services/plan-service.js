import { planRepository } from "../repositories/index.js";

const VALID_BILLING_CYCLES = ["MONTHLY", "QUARTERLY", "YEARLY", "LIFETIME"];

function parseId(id, label = "plan id") {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error(`Invalid ${label}`);
    err.statusCode = 400;
    throw err;
  }
  return numericId;
}

function parseBooleanFlag(val, fallback) {
  if (val === undefined) return fallback;
  if (typeof val === "boolean") return val;
  const str = String(val).trim().toLowerCase();
  if (str === "true" || str === "1") return true;
  if (str === "false" || str === "0") return false;
  return fallback;
}

function toSlug(input = "") {
  return String(input)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeBillingCycle(val, fallback = "MONTHLY") {
  if (!val) return fallback;
  const cycle = String(val).trim().toUpperCase();
  if (!VALID_BILLING_CYCLES.includes(cycle)) {
    const err = new Error(
      `Invalid billingCycle. Allowed: ${VALID_BILLING_CYCLES.join(", ")}`
    );
    err.statusCode = 400;
    throw err;
  }
  return cycle;
}

export async function createPlan(payload = {}) {
  const name = payload.name ? String(payload.name).trim() : "";
  if (!name) {
    const err = new Error("Plan name is required");
    err.statusCode = 400;
    throw err;
  }

  const slug = toSlug(payload.slug || name);
  if (!slug) {
    const err = new Error("Valid plan slug is required");
    err.statusCode = 400;
    throw err;
  }

  const existingSlug = await planRepository.findPlanBySlug(slug);
  if (existingSlug) {
    const err = new Error("A plan with this slug already exists");
    err.statusCode = 409;
    throw err;
  }

  const price =
    payload.price !== undefined && payload.price !== "" ? Number(payload.price) : 0;
  if (Number.isNaN(price) || price < 0) {
    const err = new Error("Price must be a valid non-negative number");
    err.statusCode = 400;
    throw err;
  }

  const billingCycle = normalizeBillingCycle(payload.billingCycle, "MONTHLY");
  const defaultDays =
    billingCycle === "YEARLY"
      ? 365
      : billingCycle === "QUARTERLY"
      ? 90
      : billingCycle === "LIFETIME"
      ? 36500
      : 30;

  const durationDays =
    payload.durationDays !== undefined && payload.durationDays !== ""
      ? Number(payload.durationDays)
      : defaultDays;

  if (!Number.isInteger(durationDays) || durationDays <= 0) {
    const err = new Error("durationDays must be a positive integer");
    err.statusCode = 400;
    throw err;
  }

  return planRepository.createPlan({
    name,
    slug,
    description:
      payload.description !== undefined
        ? String(payload.description).trim() || null
        : null,
    price,
    currency: payload.currency
      ? String(payload.currency).trim().toUpperCase()
      : "INR",
    billingCycle,
    durationDays,
    features: payload.features !== undefined ? payload.features : null,
    isPopular: parseBooleanFlag(payload.isPopular, false),
    isActive: parseBooleanFlag(payload.isActive, true),
  });
}

export async function getAdminPlans(query = {}) {
  return planRepository.findAllPlans({
    page: query.page,
    limit: query.limit,
    search: query.search,
    billingCycle: query.billingCycle,
    onlyActive: false,
  });
}

export async function getAdminPlanById(id) {
  const planId = parseId(id);
  const plan = await planRepository.findPlanById(planId, { onlyActive: false });
  if (!plan) {
    const err = new Error("Plan not found");
    err.statusCode = 404;
    throw err;
  }
  return plan;
}

export async function updatePlan(id, payload = {}) {
  const planId = parseId(id);
  const existing = await planRepository.findPlanById(planId, {
    onlyActive: false,
  });
  if (!existing) {
    const err = new Error("Plan not found");
    err.statusCode = 404;
    throw err;
  }

  const updateData = {};

  if (payload.name !== undefined) {
    const cleanName = String(payload.name).trim();
    if (!cleanName) {
      const err = new Error("Plan name cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.name = cleanName;
  }

  if (payload.slug !== undefined) {
    const cleanSlug = toSlug(payload.slug);
    if (!cleanSlug) {
      const err = new Error("Invalid slug");
      err.statusCode = 400;
      throw err;
    }
    const duplicate = await planRepository.findPlanBySlug(cleanSlug);
    if (duplicate && duplicate.id !== planId) {
      const err = new Error("A plan with this slug already exists");
      err.statusCode = 409;
      throw err;
    }
    updateData.slug = cleanSlug;
  }

  if (payload.description !== undefined) {
    updateData.description = String(payload.description).trim() || null;
  }

  if (payload.price !== undefined && payload.price !== "") {
    const price = Number(payload.price);
    if (Number.isNaN(price) || price < 0) {
      const err = new Error("Invalid price");
      err.statusCode = 400;
      throw err;
    }
    updateData.price = price;
  }

  if (payload.currency !== undefined && String(payload.currency).trim()) {
    updateData.currency = String(payload.currency).trim().toUpperCase();
  }

  if (payload.billingCycle !== undefined) {
    updateData.billingCycle = normalizeBillingCycle(
      payload.billingCycle,
      existing.billingCycle
    );
  }

  if (payload.durationDays !== undefined && payload.durationDays !== "") {
    const days = Number(payload.durationDays);
    if (!Number.isInteger(days) || days <= 0) {
      const err = new Error("durationDays must be a positive integer");
      err.statusCode = 400;
      throw err;
    }
    updateData.durationDays = days;
  }

  if (payload.features !== undefined) {
    updateData.features = payload.features;
  }

  if (payload.isPopular !== undefined) {
    updateData.isPopular = parseBooleanFlag(
      payload.isPopular,
      existing.isPopular
    );
  }

  if (payload.isActive !== undefined) {
    updateData.isActive = parseBooleanFlag(payload.isActive, existing.isActive);
  }

  if (Object.keys(updateData).length === 0) {
    const err = new Error("No valid fields provided to update");
    err.statusCode = 400;
    throw err;
  }

  return planRepository.updatePlanById(planId, updateData);
}

export async function deletePlan(id) {
  const planId = parseId(id);
  const existing = await planRepository.findPlanById(planId, {
    onlyActive: false,
  });
  if (!existing) {
    const err = new Error("Plan not found");
    err.statusCode = 404;
    throw err;
  }

  try {
    await planRepository.deletePlanById(planId);
    return { id: planId };
  } catch (err) {
    if (err?.code === "P2003") {
      const conflictErr = new Error(
        "Cannot delete plan because subscriptions exist for it. Deactivate it instead."
      );
      conflictErr.statusCode = 409;
      throw conflictErr;
    }
    throw err;
  }
}

export async function getPublicPlans(query = {}) {
  return planRepository.findAllPlans({
    page: query.page,
    limit: query.limit,
    search: query.search,
    billingCycle: query.billingCycle,
    onlyActive: true,
  });
}

export async function getPublicPlanById(id) {
  const planId = parseId(id);
  const plan = await planRepository.findPlanById(planId, { onlyActive: true });
  if (!plan) {
    const err = new Error("Plan not found");
    err.statusCode = 404;
    throw err;
  }
  return plan;
}

export const planService = {
  createPlan,
  getAdminPlans,
  getAdminPlanById,
  updatePlan,
  deletePlan,
  getPublicPlans,
  getPublicPlanById,
};
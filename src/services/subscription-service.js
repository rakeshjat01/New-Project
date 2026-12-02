import {
  subscriptionRepository,
  planRepository,
} from "../repositories/index.js";

const VALID_STATUSES = ["PENDING", "ACTIVE", "EXPIRED", "CANCELLED"];
const DAY_IN_MS = 24 * 60 * 60 * 1000;

function parseId(id, label = "subscription id") {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error(`Invalid ${label}`);
    err.statusCode = 400;
    throw err;
  }
  return numericId;
}

export async function getUserSubscriptions(userId, query = {}) {
  return subscriptionRepository.findAllSubscriptions({
    page: query.page,
    limit: query.limit,
    userId: Number(userId),
    status: query.status,
  });
}

export async function createAdminSubscription(payload = {}) {
  const userId = parseId(payload.userId, "userId");
  const planId = parseId(payload.planId, "planId");

  const plan = await planRepository.findPlanById(planId, { onlyActive: false });
  if (!plan) {
    const err = new Error("Selected plan not found");
    err.statusCode = 404;
    throw err;
  }

  const status = payload.status
    ? String(payload.status).trim().toUpperCase()
    : "ACTIVE";

  if (!VALID_STATUSES.includes(status)) {
    const err = new Error(
      `Invalid status. Allowed: ${VALID_STATUSES.join(", ")}`
    );
    err.statusCode = 400;
    throw err;
  }

  const now = new Date();
  let startsAt = now;

  if (payload.startsAt) {
    const parsedStart = new Date(payload.startsAt);
    if (Number.isNaN(parsedStart.getTime())) {
      const err = new Error("Invalid startsAt date");
      err.statusCode = 400;
      throw err;
    }
    startsAt = parsedStart;
  } else if (status === "ACTIVE") {
    const existingActive =
      await subscriptionRepository.findActiveSubscriptionByUserId(userId, now);
    if (existingActive && new Date(existingActive.endsAt) > now) {
      startsAt = new Date(existingActive.endsAt);
    }
  }

  let endsAt;
  if (payload.endsAt) {
    const parsedEnd = new Date(payload.endsAt);
    if (Number.isNaN(parsedEnd.getTime())) {
      const err = new Error("Invalid endsAt date");
      err.statusCode = 400;
      throw err;
    }
    endsAt = parsedEnd;
  } else {
    endsAt = new Date(startsAt.getTime() + plan.durationDays * DAY_IN_MS);
  }

  try {
    return await subscriptionRepository.createSubscription({
      userId,
      planId: plan.id,
      status,
      startsAt,
      endsAt,
      cancelledAt: status === "CANCELLED" ? now : null,
    });
  } catch (err) {
    if (err?.code === "P2003") {
      const notFoundErr = new Error("User not found for given userId");
      notFoundErr.statusCode = 404;
      throw notFoundErr;
    }
    throw err;
  }
}

export async function getAdminSubscriptions(query = {}) {
  return subscriptionRepository.findAllSubscriptions({
    page: query.page,
    limit: query.limit,
    userId: query.userId,
    planId: query.planId,
    status: query.status,
  });
}

export async function updateAdminSubscriptionStatus(subscriptionId, payload = {}) {
  const subId = parseId(subscriptionId);
  const existing = await subscriptionRepository.findSubscriptionById(subId);

  if (!existing) {
    const err = new Error("Subscription not found");
    err.statusCode = 404;
    throw err;
  }

  const nextStatus = payload.status
    ? String(payload.status).trim().toUpperCase()
    : "";

  if (!VALID_STATUSES.includes(nextStatus)) {
    const err = new Error(
      `Invalid status. Allowed: ${VALID_STATUSES.join(", ")}`
    );
    err.statusCode = 400;
    throw err;
  }

  const updateData = {
    status: nextStatus,
    cancelledAt:
      nextStatus === "CANCELLED"
        ? existing.cancelledAt || new Date()
        : null,
  };

  if (payload.endsAt) {
    const parsedEnd = new Date(payload.endsAt);
    if (Number.isNaN(parsedEnd.getTime())) {
      const err = new Error("Invalid endsAt date");
      err.statusCode = 400;
      throw err;
    }
    updateData.endsAt = parsedEnd;
  }

  return subscriptionRepository.updateSubscriptionById(subId, updateData);
}

export async function deleteAdminSubscription(subscriptionId) {
  const subId = parseId(subscriptionId);
  const existing = await subscriptionRepository.findSubscriptionById(subId);

  if (!existing) {
    const err = new Error("Subscription not found");
    err.statusCode = 404;
    throw err;
  }

  await subscriptionRepository.deleteSubscriptionById(subId);
  return { id: subId };
}

export const subscriptionService = {
  getUserSubscriptions,
  createAdminSubscription,
  getAdminSubscriptions,
  updateAdminSubscriptionStatus,
  deleteAdminSubscription,
};
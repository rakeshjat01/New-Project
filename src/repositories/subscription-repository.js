import { prisma } from "../config/prisma.js";

export async function createSubscription(data) {
  return prisma.subscription.create({
    data,
    include: {
      plan: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export async function findAllSubscriptions({
  page = 1,
  limit = 20,
  userId = null,
  planId = null,
  status = "",
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (safePage - 1) * safeLimit;

  const where = {};

  if (userId) {
    where.userId = Number(userId);
  }

  if (planId) {
    where.planId = Number(planId);
  }

  if (status && String(status).trim()) {
    where.status = String(status).trim().toUpperCase();
  }

  const [items, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      skip,
      take: safeLimit,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        plan: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
    prisma.subscription.count({ where }),
  ]);

  return {
    items,
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

export async function findSubscriptionById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  return prisma.subscription.findUnique({
    where: { id: numericId },
    include: {
      plan: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export async function findActiveSubscriptionByUserId(userId, now = new Date()) {
  return prisma.subscription.findFirst({
    where: {
      userId: Number(userId),
      status: "ACTIVE",
      endsAt: { gt: now },
    },
    orderBy: { endsAt: "desc" },
    include: { plan: true },
  });
}

export async function updateSubscriptionById(id, data) {
  return prisma.subscription.update({
    where: { id: Number(id) },
    data,
    include: {
      plan: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export async function deleteSubscriptionById(id) {
  return prisma.subscription.delete({
    where: { id: Number(id) },
  });
}

export const subscriptionRepository = {
  createSubscription,
  findAllSubscriptions,
  findSubscriptionById,
  findActiveSubscriptionByUserId,
  updateSubscriptionById,
  deleteSubscriptionById,
};
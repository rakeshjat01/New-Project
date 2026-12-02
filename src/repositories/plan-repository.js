import { prisma } from "../config/prisma.js";

export async function createPlan(data) {
  return prisma.plan.create({ data });
}

export async function findAllPlans({
  page = 1,
  limit = 20,
  search = "",
  billingCycle = "",
  onlyActive = false,
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (safePage - 1) * safeLimit;

  const where = {};

  if (onlyActive) {
    where.isActive = true;
  }

  if (billingCycle && String(billingCycle).trim()) {
    where.billingCycle = String(billingCycle).trim().toUpperCase();
  }

  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.plan.findMany({
      where,
      skip,
      take: safeLimit,
      orderBy: [{ price: "asc" }, { id: "asc" }],
    }),
    prisma.plan.count({ where }),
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

export async function findPlanById(id, { onlyActive = false } = {}) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const where = { id: numericId };
  if (onlyActive) {
    where.isActive = true;
  }

  return prisma.plan.findFirst({ where });
}

export async function findPlanBySlug(slug) {
  if (!slug) return null;
  return prisma.plan.findUnique({
    where: { slug: String(slug).trim().toLowerCase() },
  });
}

export async function updatePlanById(id, data) {
  return prisma.plan.update({
    where: { id: Number(id) },
    data,
  });
}

export async function deletePlanById(id) {
  return prisma.plan.delete({
    where: { id: Number(id) },
  });
}

export const planRepository = {
  createPlan,
  findAllPlans,
  findPlanById,
  findPlanBySlug,
  updatePlanById,
  deletePlanById,
};
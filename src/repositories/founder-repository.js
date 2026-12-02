import { prisma } from "../config/prisma.js";

export async function createFounder(data) {
  return prisma.founder.create({ data });
}

export async function findAllFounders({
  page = 1,
  limit = 10,
  search = "",
  onlyActive = false,
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (safePage - 1) * safeLimit;

  const where = {};

  if (onlyActive) {
    where.isActive = true;
  }

  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { role: { contains: q, mode: "insensitive" } },
      { vision: { contains: q, mode: "insensitive" } },
      { bio: { contains: q, mode: "insensitive" } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.founder.findMany({
      where,
      skip,
      take: safeLimit,
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.founder.count({ where }),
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

export async function findFounderById(id, { onlyActive = false } = {}) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const where = { id: numericId };
  if (onlyActive) {
    where.isActive = true;
  }

  return prisma.founder.findFirst({ where });
}

export async function updateFounderById(id, data) {
  return prisma.founder.update({
    where: { id: Number(id) },
    data,
  });
}

export async function deleteFounderById(id) {
  return prisma.founder.delete({
    where: { id: Number(id) },
  });
}

export const founderRepository = {
  createFounder,
  findAllFounders,
  findFounderById,
  updateFounderById,
  deleteFounderById,
};
import { prisma } from "../config/prisma.js";

export async function createCategory(data) {
  return prisma.category.create({ data });
}

export async function findAllCategories({
  page = 1,
  limit = 50,
  search = "",
  type = "",
  onlyActive = false,
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));
  const skip = (safePage - 1) * safeLimit;

  const where = {};

  if (onlyActive) {
    where.isActive = true;
  }

  if (type && String(type).trim()) {
    where.type = {
      equals: String(type).trim(),
      mode: "insensitive",
    };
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
    prisma.category.findMany({
      where,
      skip,
      take: safeLimit,
      orderBy: [{ id: "asc" }],
    }),
    prisma.category.count({ where }),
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

export async function findCategoryById(id, { onlyActive = false } = {}) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const where = { id: numericId };
  if (onlyActive) {
    where.isActive = true;
  }

  return prisma.category.findFirst({ where });
}

export async function findCategoryBySlug(slug) {
  if (!slug) return null;
  return prisma.category.findUnique({
    where: { slug: String(slug).trim().toLowerCase() },
  });
}

export async function updateCategoryById(id, data) {
  return prisma.category.update({
    where: { id: Number(id) },
    data,
  });
}

export async function deleteCategoryById(id) {
  return prisma.category.delete({
    where: { id: Number(id) },
  });
}

export const categoryRepository = {
  createCategory,
  findAllCategories,
  findCategoryById,
  findCategoryBySlug,
  updateCategoryById,
  deleteCategoryById,
};
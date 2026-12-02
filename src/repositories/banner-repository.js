import { prisma } from "../config/prisma.js";

export async function createBanner(data) {
  return prisma.banner.create({ data });
}

export async function findAllBanners({
  page = 1,
  limit = 20,
  search = "",
  onlyActive = false,
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (safePage - 1) * safeLimit;

  const where = {};

  if (onlyActive) {
    where.isActive = true;
  }

  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { subtitle: { contains: q, mode: "insensitive" } },
      { badgeText: { contains: q, mode: "insensitive" } },
      { ctaText: { contains: q, mode: "insensitive" } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.banner.findMany({
      where,
      skip,
      take: safeLimit,
      orderBy: [{ id: "desc" }],
    }),
    prisma.banner.count({ where }),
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

export async function findBannerById(id, { onlyActive = false } = {}) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const where = { id: numericId };
  if (onlyActive) {
    where.isActive = true;
  }

  return prisma.banner.findFirst({ where });
}

export async function updateBannerById(id, data) {
  return prisma.banner.update({
    where: { id: Number(id) },
    data,
  });
}

export async function deleteBannerById(id) {
  return prisma.banner.delete({
    where: { id: Number(id) },
  });
}

export const bannerRepository = {
  createBanner,
  findAllBanners,
  findBannerById,
  updateBannerById,
  deleteBannerById,
};
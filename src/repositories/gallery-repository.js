import { prisma } from "../config/prisma.js";

const galleryInclude = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      type: true,
      isActive: true,
    },
  },
};

export async function createGalleryItem(data) {
  return prisma.gallery.create({
    data,
    include: galleryInclude,
  });
}

export async function findAllGalleryItems({
  page = 1,
  limit = 20,
  search = "",
  categoryId = null,
  onlyActive = false,
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (safePage - 1) * safeLimit;

  const where = {};

  if (onlyActive) {
    where.isActive = true;
  }

  if (categoryId !== null && categoryId !== undefined && categoryId !== "") {
    const parsedCatId = Number(categoryId);
    if (Number.isInteger(parsedCatId) && parsedCatId > 0) {
      where.categoryId = parsedCatId;
    }
  }

  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      {
        category: {
          is: {
            name: { contains: q, mode: "insensitive" },
          },
        },
      },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.gallery.findMany({
      where,
      skip,
      take: safeLimit,
      orderBy: [{ sortOrder: "asc" }, { id: "desc" }],
      include: galleryInclude,
    }),
    prisma.gallery.count({ where }),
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

export async function findGalleryItemById(id, { onlyActive = false } = {}) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const where = { id: numericId };
  if (onlyActive) {
    where.isActive = true;
  }

  return prisma.gallery.findFirst({
    where,
    include: galleryInclude,
  });
}

export async function updateGalleryItemById(id, data) {
  return prisma.gallery.update({
    where: { id: Number(id) },
    data,
    include: galleryInclude,
  });
}

export async function deleteGalleryItemById(id) {
  return prisma.gallery.delete({
    where: { id: Number(id) },
  });
}

export const galleryRepository = {
  createGalleryItem,
  findAllGalleryItems,
  findGalleryItemById,
  updateGalleryItemById,
  deleteGalleryItemById,
};
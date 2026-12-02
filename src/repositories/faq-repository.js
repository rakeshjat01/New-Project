import { prisma } from "../config/prisma.js";

const faqInclude = {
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

export async function createFaq(data) {
  return prisma.faq.create({
    data,
    include: faqInclude,
  });
}

export async function findAllFaqs({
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
      { question: { contains: q, mode: "insensitive" } },
      { answer: { contains: q, mode: "insensitive" } },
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
    prisma.faq.findMany({
      where,
      skip,
      take: safeLimit,
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: faqInclude,
    }),
    prisma.faq.count({ where }),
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

export async function findFaqById(id, { onlyActive = false } = {}) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const where = { id: numericId };
  if (onlyActive) {
    where.isActive = true;
  }

  return prisma.faq.findFirst({
    where,
    include: faqInclude,
  });
}

export async function updateFaqById(id, data) {
  return prisma.faq.update({
    where: { id: Number(id) },
    data,
    include: faqInclude,
  });
}

export async function deleteFaqById(id) {
  return prisma.faq.delete({
    where: { id: Number(id) },
  });
}

export const faqRepository = {
  createFaq,
  findAllFaqs,
  findFaqById,
  updateFaqById,
  deleteFaqById,
};
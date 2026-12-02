import { prisma } from "../config/prisma.js";

export async function createBlog(data) {
  return prisma.blog.create({
    data,
  });
}

export async function findAllBlogs({
  status,
  search,
  startDate,
  endDate,
  page = 1,
  limit = 10,
} = {}) {
  const cleanSearch = search ? String(search).trim() : "";
  const skip = (page - 1) * limit;

  const createdAt = {};
  if (startDate) createdAt.gte = startDate;
  if (endDate) createdAt.lte = endDate;

  const where = {
    ...(status ? { status } : {}),
    ...(startDate || endDate ? { createdAt } : {}),
    ...(cleanSearch
      ? {
          OR: [
            { title: { contains: cleanSearch, mode: "insensitive" } },
            { slug: { contains: cleanSearch, mode: "insensitive" } },
            { excerpt: { contains: cleanSearch, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [blogs, total] = await Promise.all([
    prisma.blog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.blog.count({ where }),
  ]);

  return {
    items: blogs,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function findBlogById(id) {
  return prisma.blog.findUnique({
    where: { id },
  });
}

export async function updateBlog(id, data) {
  return prisma.blog.update({
    where: { id },
    data,
  });
}

export async function deleteBlog(id) {
  return prisma.blog.delete({
    where: { id },
  });
}

export async function findPublicBlogs({
  search,
  page = 1,
  limit = 10,
} = {}) {
  const cleanSearch = search ? String(search).trim() : "";
  const skip = (page - 1) * limit;

  const where = {
    status: "PUBLISHED",
    ...(cleanSearch
      ? {
          OR: [
            { title: { contains: cleanSearch, mode: "insensitive" } },
            { slug: { contains: cleanSearch, mode: "insensitive" } },
            { excerpt: { contains: cleanSearch, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [blogs, total] = await Promise.all([
    prisma.blog.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    }),
    prisma.blog.count({ where }),
  ]);

  return {
    items: blogs,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function findPublicBlogByIdOrSlug(idOrSlug) {
  const numericId = Number(idOrSlug);

  if (Number.isInteger(numericId) && numericId > 0) {
    return prisma.blog.findFirst({
      where: {
        id: numericId,
        status: "PUBLISHED",
      },
    });
  }

  const normalizedSlug = String(idOrSlug || "").trim().toLowerCase();
  if (!normalizedSlug) {
    return null;
  }

  return prisma.blog.findFirst({
    where: {
      slug: normalizedSlug,
      status: "PUBLISHED",
    },
  });
}

export const blogRepository = {
  createBlog,
  findAllBlogs,
  findBlogById,
  updateBlog,
  deleteBlog,
  findPublicBlogs,
  findPublicBlogByIdOrSlug,
};
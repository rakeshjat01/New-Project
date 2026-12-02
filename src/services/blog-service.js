import { BlogRepository } from "../repositories/index.js";

const VALID_BLOG_STATUSES = ["DRAFT", "PUBLISHED"];

function makeSlug(title, customSlug) {
  const source = customSlug && String(customSlug).trim() ? customSlug : title;
  return String(source)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseId(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error("Invalid blog id");
    err.statusCode = 400;
    throw err;
  }
  return numericId;
}

function parsePagination({ page, limit }) {
  const parsedPage = Number.parseInt(page ?? "1", 10);
  const parsedLimit = Number.parseInt(limit ?? "10", 10);

  if (Number.isNaN(parsedPage) || parsedPage < 1) {
    const err = new Error("Page must be a positive integer");
    err.statusCode = 400;
    throw err;
  }

  if (Number.isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    const err = new Error("Limit must be an integer between 1 and 100");
    err.statusCode = 400;
    throw err;
  }

  return { page: parsedPage, limit: parsedLimit };
}

function parseDateRange({ startDate, endDate }) {
  let parsedStart;
  let parsedEnd;

  if (startDate) {
    parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
      const err = new Error("Invalid startDate format");
      err.statusCode = 400;
      throw err;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(startDate).trim())) {
      parsedStart.setHours(0, 0, 0, 0);
    }
  }

  if (endDate) {
    parsedEnd = new Date(endDate);
    if (Number.isNaN(parsedEnd.getTime())) {
      const err = new Error("Invalid endDate format");
      err.statusCode = 400;
      throw err;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(endDate).trim())) {
      parsedEnd.setHours(23, 59, 59, 999);
    }
  }

  if (parsedStart && parsedEnd && parsedStart > parsedEnd) {
    const err = new Error("startDate cannot be greater than endDate");
    err.statusCode = 400;
    throw err;
  }

  return { startDate: parsedStart, endDate: parsedEnd };
}

export async function createBlog(payload = {}) {
  const title = payload.title ? String(payload.title).trim() : "";
  const content = payload.content ? String(payload.content).trim() : "";
  const excerpt = payload.excerpt ? String(payload.excerpt).trim() : null;
  const coverImage = payload.coverImage
    ? String(payload.coverImage).trim()
    : null;

  if (!title || !content) {
    const err = new Error("Title and content are required");
    err.statusCode = 400;
    throw err;
  }

  const normalizedStatus = payload.status
    ? String(payload.status).trim().toUpperCase()
    : "DRAFT";

  if (!VALID_BLOG_STATUSES.includes(normalizedStatus)) {
    const err = new Error(
      `Invalid status. Allowed values: ${VALID_BLOG_STATUSES.join(", ")}`
    );
    err.statusCode = 400;
    throw err;
  }

  const slug = makeSlug(title, payload.slug);
  if (!slug) {
    const err = new Error("Valid slug or title is required");
    err.statusCode = 400;
    throw err;
  }

  try {
    return await BlogRepository.createBlog({
      title,
      slug,
      excerpt,
      content,
      coverImage,
      status: normalizedStatus,
      publishedAt: normalizedStatus === "PUBLISHED" ? new Date() : null,
    });
  } catch (err) {
    if (err.code === "P2002") {
      const conflictErr = new Error("Blog with this slug already exists");
      conflictErr.statusCode = 409;
      throw conflictErr;
    }
    throw err;
  }
}

export async function getAllBlogs({
  status,
  search,
  startDate,
  endDate,
  page,
  limit,
} = {}) {
  let normalizedStatus;

  if (status) {
    normalizedStatus = String(status).trim().toUpperCase();
    if (!VALID_BLOG_STATUSES.includes(normalizedStatus)) {
      const err = new Error(
        `Invalid status filter. Allowed values: ${VALID_BLOG_STATUSES.join(", ")}`
      );
      err.statusCode = 400;
      throw err;
    }
  }

  const pagination = parsePagination({ page, limit });
  const dateRange = parseDateRange({ startDate, endDate });

  return BlogRepository.findAllBlogs({
    status: normalizedStatus,
    search,
    ...dateRange,
    ...pagination,
  });
}

export async function getBlogById(id) {
  const numericId = parseId(id);
  const blog = await BlogRepository.findBlogById(numericId);

  if (!blog) {
    const err = new Error("Blog not found");
    err.statusCode = 404;
    throw err;
  }

  return blog;
}

export async function updateBlog(id, payload = {}) {
  const numericId = parseId(id);
  const existingBlog = await BlogRepository.findBlogById(numericId);

  if (!existingBlog) {
    const err = new Error("Blog not found");
    err.statusCode = 404;
    throw err;
  }

  const updateData = {};

  if (payload.title !== undefined) {
    const title = String(payload.title).trim();
    if (!title) {
      const err = new Error("Title cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.title = title;
  }

  if (payload.slug !== undefined) {
    const slug = makeSlug(updateData.title || existingBlog.title, payload.slug);
    if (!slug) {
      const err = new Error("Invalid slug");
      err.statusCode = 400;
      throw err;
    }
    updateData.slug = slug;
  }

  if (payload.content !== undefined) {
    const content = String(payload.content).trim();
    if (!content) {
      const err = new Error("Content cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.content = content;
  }

  if (payload.excerpt !== undefined) {
    updateData.excerpt = payload.excerpt ? String(payload.excerpt).trim() : null;
  }

  if (payload.coverImage !== undefined) {
    updateData.coverImage = payload.coverImage
      ? String(payload.coverImage).trim()
      : null;
  }

  if (payload.status !== undefined) {
    const normalizedStatus = String(payload.status).trim().toUpperCase();
    if (!VALID_BLOG_STATUSES.includes(normalizedStatus)) {
      const err = new Error(
        `Invalid status. Allowed values: ${VALID_BLOG_STATUSES.join(", ")}`
      );
      err.statusCode = 400;
      throw err;
    }
    updateData.status = normalizedStatus;
    if (normalizedStatus === "PUBLISHED" && !existingBlog.publishedAt) {
      updateData.publishedAt = new Date();
    }
  }

  try {
    return await BlogRepository.updateBlog(numericId, updateData);
  } catch (err) {
    if (err.code === "P2002") {
      const conflictErr = new Error("Blog with this slug already exists");
      conflictErr.statusCode = 409;
      throw conflictErr;
    }
    throw err;
  }
}

export async function deleteBlog(id) {
  const numericId = parseId(id);

  try {
    return await BlogRepository.deleteBlog(numericId);
  } catch (err) {
    if (err.code === "P2025") {
      const notFoundErr = new Error("Blog not found");
      notFoundErr.statusCode = 404;
      throw notFoundErr;
    }
    throw err;
  }
}

export async function getPublicBlogs({ search, page, limit } = {}) {
  const pagination = parsePagination({ page, limit });

  return BlogRepository.findPublicBlogs({
    search,
    ...pagination,
  });
}

export async function getPublicBlog(idOrSlug) {
  if (!idOrSlug || !String(idOrSlug).trim()) {
    const err = new Error("Blog id or slug is required");
    err.statusCode = 400;
    throw err;
  }

  const blog = await BlogRepository.findPublicBlogByIdOrSlug(idOrSlug);

  if (!blog) {
    const err = new Error("Blog not found");
    err.statusCode = 404;
    throw err;
  }

  return blog;
}

export const blogService = {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  getPublicBlogs,
  getPublicBlog,
};
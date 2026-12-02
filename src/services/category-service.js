import { categoryRepository } from "../repositories/index.js";

function parseId(id, label = "category id") {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    const err = new Error(`Invalid ${label}`);
    err.statusCode = 400;
    throw err;
  }
  return numericId;
}

function parseBooleanFlag(val, fallback) {
  if (val === undefined) return fallback;
  if (typeof val === "boolean") return val;
  const str = String(val).trim().toLowerCase();
  if (str === "true" || str === "1") return true;
  if (str === "false" || str === "0") return false;
  return fallback;
}

function toSlug(input = "") {
  return String(input)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function createCategory(payload = {}) {
  const name = payload.name ? String(payload.name).trim() : "";
  if (!name) {
    const err = new Error("Category name is required");
    err.statusCode = 400;
    throw err;
  }

  const slug = toSlug(payload.slug || name);
  if (!slug) {
    const err = new Error("Valid category slug is required");
    err.statusCode = 400;
    throw err;
  }

  const existingSlug = await categoryRepository.findCategoryBySlug(slug);
  if (existingSlug) {
    const err = new Error("A category with this slug already exists");
    err.statusCode = 409;
    throw err;
  }

  return categoryRepository.createCategory({
    name,
    slug,
    description:
      payload.description !== undefined
        ? String(payload.description).trim() || null
        : null,
    type:
      payload.type !== undefined
        ? String(payload.type).trim().toUpperCase() || null
        : null,
    isActive: parseBooleanFlag(payload.isActive, true),
  });
}

export async function getPublicCategories(query = {}) {
  return categoryRepository.findAllCategories({
    page: query.page,
    limit: query.limit,
    search: query.search,
    type: query.type,
    onlyActive: true,
  });
}

export async function getPublicCategoryById(id) {
  const categoryId = parseId(id);
  const category = await categoryRepository.findCategoryById(categoryId, {
    onlyActive: true,
  });
  if (!category) {
    const err = new Error("Category not found");
    err.statusCode = 404;
    throw err;
  }
  return category;
}

export async function getAdminCategories(query = {}) {
  return categoryRepository.findAllCategories({
    page: query.page,
    limit: query.limit,
    search: query.search,
    type: query.type,
    onlyActive: false,
  });
}

export async function getAdminCategoryById(id) {
  const categoryId = parseId(id);
  const category = await categoryRepository.findCategoryById(categoryId, {
    onlyActive: false,
  });
  if (!category) {
    const err = new Error("Category not found");
    err.statusCode = 404;
    throw err;
  }
  return category;
}

export async function updateCategory(id, payload = {}) {
  const categoryId = parseId(id);
  const existing = await categoryRepository.findCategoryById(categoryId, {
    onlyActive: false,
  });
  if (!existing) {
    const err = new Error("Category not found");
    err.statusCode = 404;
    throw err;
  }

  const updateData = {};

  if (payload.name !== undefined) {
    const cleanName = String(payload.name).trim();
    if (!cleanName) {
      const err = new Error("Category name cannot be empty");
      err.statusCode = 400;
      throw err;
    }
    updateData.name = cleanName;
  }

  if (payload.slug !== undefined) {
    const cleanSlug = toSlug(payload.slug);
    if (!cleanSlug) {
      const err = new Error("Invalid slug");
      err.statusCode = 400;
      throw err;
    }
    const duplicate = await categoryRepository.findCategoryBySlug(cleanSlug);
    if (duplicate && duplicate.id !== categoryId) {
      const err = new Error("A category with this slug already exists");
      err.statusCode = 409;
      throw err;
    }
    updateData.slug = cleanSlug;
  }

  if (payload.description !== undefined) {
    updateData.description = String(payload.description).trim() || null;
  }

  if (payload.type !== undefined) {
    updateData.type = String(payload.type).trim().toUpperCase() || null;
  }

  if (payload.isActive !== undefined) {
    updateData.isActive = parseBooleanFlag(payload.isActive, existing.isActive);
  }

  if (Object.keys(updateData).length === 0) {
    const err = new Error("No valid fields provided to update");
    err.statusCode = 400;
    throw err;
  }

  return categoryRepository.updateCategoryById(categoryId, updateData);
}

export async function deleteCategory(id) {
  const categoryId = parseId(id);
  const existing = await categoryRepository.findCategoryById(categoryId, {
    onlyActive: false,
  });
  if (!existing) {
    const err = new Error("Category not found");
    err.statusCode = 404;
    throw err;
  }

  await categoryRepository.deleteCategoryById(categoryId);
  return { id: categoryId };
}

export const categoryService = {
  createCategory,
  getPublicCategories,
  getPublicCategoryById,
  getAdminCategories,
  getAdminCategoryById,
  updateCategory,
  deleteCategory,
};